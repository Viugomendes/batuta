// Ajustes, copia de seguridad y sincronización opcional con Supabase.
// La app escribe siempre primero en el dispositivo; la nube solo junta lo de varios dispositivos.
const Nube = (() => {
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';');
const PREFS = /^(opt|meta|inst|listas|lector|afinador|tk\..+)$/;
let cli = null, user = null, working = false, again = false, timer, last = '', box;

/* ---------- Fusión: funciones puras, se prueban aparte ---------- */
function mergeSongs(here, dead, rows) { // gana la versión guardada más tarde, también si es un borrado
  const m = new Map(here.map(s => [s.id, s])), d = { ...dead };
  for (const r of rows) { const l = m.get(r.id), mine = Math.max(l?.mod || 0, d[r.id] || 0); if (r.mod <= mine) continue; if (r.borrada) { m.delete(r.id); d[r.id] = r.mod; } else { m.set(r.id, { ...r.datos, id:r.id, mod:r.mod }); delete d[r.id]; } }
  return { songs:[...m.values()].sort((a, b) => (b.mod || 0)-(a.mod || 0)), dead:d };
}
const okTry = x => x && typeof x.id === 'string' && x.id.length < 80 && Number.isFinite(x.t) && typeof x.e === 'string';
const okSong = s => s && typeof s.id === 'string' && s.id.length < 80 && typeof s.title === 'string' && (Array.isArray(s.lines) || Array.isArray(s.chords) && Array.isArray(s.beats) && s.beats.every(Number.isFinite));

/* ---------- Copia de seguridad ---------- */
const prefs = () => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('acordes.') && PREFS.test(k.slice(8))) o[k.slice(8)] = Datos.get(k.slice(8)); } } catch {} return o; };
const backup = () => JSON.stringify({ batuta:1, fecha:new Date().toISOString(), intentos:Oido.log(), songs:Datos.get('songs', []), prefs:prefs() });
function restore(txt) {
  let d; try { d = JSON.parse(txt); } catch { return 'Ese texto no es una copia de Batuta.'; } if (d?.batuta !== 1) return 'Ese texto no es una copia de Batuta.';
  const n = Oido.merge((d.intentos || []).filter(okTry).map(({ s:_, ...x }) => x)), here = Datos.get('songs', []), ids = new Set(here.map(s => s.id)), add = (d.songs || []).filter(s => okSong(s) && !ids.has(s.id)).map(s => ({ ...s, mod:Date.now() }));
  if (add.length && !Datos.set('songs', [...add, ...here])) return 'No cabe todo en este navegador.'; for (const k in d.prefs || {}) if (PREFS.test(k) && Datos.get(k) == null) Datos.set(k, d.prefs[k]); if (Array.isArray(d.prefs?.listas)) { const mias = Canciones.listas(), ya = new Set(mias.map(l => l.id)), mas = d.prefs.listas.filter(l => l && typeof l.id === 'string' && Array.isArray(l.ids) && !ya.has(l.id)); if (mas.length) Datos.set('listas', [...mias, ...mas]); } Canciones.lista(); soon(); return `Recuperado: ${n} respuestas y ${add.length} canciones.`;
}

/* ---------- Sincronización ---------- */
const chk = r => { if (r.error) throw r.error; return r.data; };
async function pull(table, since) { const out = []; for (;;) { const rows = chk(await cli.from(table).select('*').gt('subido', since).order('subido').order('id').range(out.length, out.length+499)); out.push(...rows); if (rows.length < 500) return [out, out.length ? out.at(-1).subido : since]; } }
async function push(table, rows, conf) { for (let i = 0; i < rows.length; i += 300) chk(await cli.from(table).upsert(rows.slice(i, i+300), { onConflict:conf, ignoreDuplicates: table === 'intentos' })); }
async function sync() {
  if (!cli || !user || !navigator.onLine) return paint(); if (working) { again = true; return; } working = true; last = ''; paint(); const me = user.id;
  try {
    // Si aquí había datos de otra cuenta, se apartan: nunca se mezclan dos personas
    const prev = Datos.get('nube.uid', null); if (prev && prev !== me) { Datos.set('copia.'+prev, backup()); Oido.reset(); Datos.set('songs', []); Datos.quiet = true; Datos.set('listas', []); Datos.quiet = false; Datos.set('nube.dead', {}); Datos.set('nube.mods', {}); Datos.set('nube.cur', {}); Datos.set('sesion', null); }
    if (prev !== me) { Datos.set('nube.uid', me); Datos.set('nube.cur', {}); Oido.log().forEach(x => delete x.s); }
    const C = Datos.get('nube.cur', {}), zero = '1970-01-01T00:00:00Z', back = c => c ? new Date(Date.parse(c)-120000).toISOString() : zero; // solape por si dos dispositivos suben a la vez
    const [T, ct] = await pull('intentos', back(C.t)); if (user?.id !== me) return; Oido.merge(T.map(r => ({ ...r.datos, id:r.id, s:1 })).filter(okTry));
    const up = Oido.log().filter(x => !x.s && x.id); await push('intentos', up.map(({ s, id, ...datos }) => ({ user_id:me, id, datos })), 'user_id,id'); up.forEach(x => x.s = 1); Oido.store();
    const [S, cs] = await pull('canciones', back(C.s)); if (user?.id !== me) return; const M = mergeSongs(Datos.get('songs', []), Datos.get('nube.dead', {}), S.filter(r => r.borrada || okSong({ ...r.datos, id:r.id }))); Datos.set('songs', M.songs); Datos.set('nube.dead', M.dead);
    const seen = new Map(S.map(r => [r.id, r.mod])), sent = Datos.get('nube.sent', {}), key = me+'|', out = [];
    for (const s of M.songs) { const mod = s.mod || 1; if ((sent[key+s.id] || 0) < mod && (seen.get(s.id) || 0) < mod) { const { mod:_, ...datos } = s; out.push({ user_id:me, id:s.id, datos, mod, borrada:false }); } sent[key+s.id] = mod; }
    for (const id in M.dead) { if ((sent[key+id] || 0) < M.dead[id] && (seen.get(id) || 0) < M.dead[id]) out.push({ user_id:me, id, datos:{}, mod:M.dead[id], borrada:true }); sent[key+id] = M.dead[id]; }
    await push('canciones', out, 'user_id,id'); Datos.set('nube.sent', sent);
    const R = chk(await cli.from('ajustes').select('*')), mods = Datos.get('nube.mods', {}), send = []; Datos.quiet = true; for (const r of R) if (PREFS.test(r.clave) && r.mod > (mods[r.clave] || 0)) { Datos.set(r.clave, r.valor); mods[r.clave] = r.mod; } Datos.quiet = false;
    const rm = new Map(R.map(r => [r.clave, r.mod])); for (const k in mods) if (mods[k] > (rm.get(k) || 0)) send.push({ user_id:me, clave:k, valor:Datos.get(k), mod:mods[k] }); await push('ajustes', send, 'user_id,clave'); Datos.set('nube.mods', mods);
    Datos.set('nube.cur', { t:ct, s:cs }); Datos.set('nube.fecha', Date.now()); Canciones.lista(); Oido.refresh();
  } catch (e) { Datos.quiet = false; console.warn(e); last = 'No se ha podido sincronizar. Tus datos siguen en este dispositivo y lo volveré a intentar.'; }
  finally { working = false; paint(); if (again) { again = false; soon(); } }
}
const soon = () => { if (!user) return; clearTimeout(timer); timer = setTimeout(sync, 4000); };
Datos.changed = k => { if (PREFS.test(k)) { const m = Datos.get('nube.mods', {}); m[k] = Date.now(); Datos.set('nube.mods', m); soon(); } else if (k === 'intentos' || k === 'songs') soon(); };

/* ---------- Pantalla de ajustes ---------- */
const when = () => { const t = Datos.get('nube.fecha', 0); return t ? 'Última vez: '+new Date(t).toLocaleString('es-ES', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' })+'.' : ''; };
function paint() {
  const a = $('aj-c'); if (!a) return; const on = typeof CONFIG === 'object' && CONFIG.url;
  a.innerHTML = !on ? '<h2>Tus datos</h2><p class="soft">Todo se guarda en este navegador. Haz una copia si vas a cambiar de dispositivo.</p>' : !user ? `<h2>Tu cuenta</h2><p class="soft" style="margin:6px 0 14px">Entra para tener tu racha, tus lecciones y tus canciones en el móvil y en el ordenador. Sin cuenta, todo funciona igual en este dispositivo.</p><button class="go" id="aj-in">Entrar con GitHub</button>`
    : `<h2>Tu cuenta</h2><p style="margin:6px 0">Has entrado como <b>${esc(user.user_metadata?.user_name || user.email || 'usuario de GitHub')}</b>.</p><p class="soft" role="status">${working ? 'Sincronizando…' : last || when()}</p><div class="row" style="margin-top:14px"><button class="go" id="aj-s" ${working ? 'disabled' : ''}>Sincronizar ahora</button><button id="aj-out">Salir</button><button id="aj-del">Borrar mis datos de la nube</button></div><div id="aj-sure" hidden style="margin-top:14px"><p><b>¿Borrar de la nube tu progreso, tus canciones y tus ajustes?</b> No se puede deshacer. En este dispositivo se quedan.</p><div class="row" style="margin-top:10px"><button id="aj-yes">Sí, borrar</button><button id="aj-no">Cancelar</button></div></div>`;
  if ($('aj-in')) $('aj-in').onclick = async () => { const { error } = await cli.auth.signInWithOAuth({ provider:'github', options:{ redirectTo:location.origin+location.pathname } }); if (error) Aviso('No se ha podido abrir GitHub. Inténtalo de nuevo.'); };
  if ($('aj-s')) { $('aj-s').onclick = sync; $('aj-out').onclick = async () => { await cli.auth.signOut({ scope:'local' }); Aviso('Has salido. Tus datos se quedan en este dispositivo.'); }; $('aj-del').onclick = () => $('aj-sure').hidden = false; $('aj-no').onclick = () => $('aj-sure').hidden = true; $('aj-yes').onclick = wipe; }
}
async function wipe() { try { for (const t of ['intentos','canciones','ajustes']) chk(await cli.from(t).delete().eq('user_id', user.id)); await cli.auth.signOut({ scope:'local' }); Oido.log().forEach(x => delete x.s); Oido.store(); Datos.set('nube.sent', {}); Datos.set('nube.cur', {}); Aviso('Borrado de la nube. He cerrado tu sesión para que no se vuelva a subir.'); } catch { Aviso('No se ha podido borrar. Inténtalo de nuevo con conexión.'); } }
function open() {
  if (!box) { box = document.createElement('div'); box.id = 'ajustes'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Ajustes'); document.body.append(box); }
  box.hidden = false; document.body.style.overflow = 'hidden'; box.innerHTML = `<div class="lt"><h1 style="flex:1">Ajustes</h1><button class="icon" id="aj-x" aria-label="Cerrar">${Ico('x')}</button></div><div class="lb"><section class="card" id="aj-c"></section>
  ${Instalar.vale() ? '<section class="card"><h2>Batuta como aplicación</h2><p class="soft" style="margin:6px 0 14px">Guárdala con su propio icono, en el móvil o en el ordenador.</p><button id="aj-app">Cómo se hace</button></section>' : ''}
  <section class="card"><h2>Copia de seguridad</h2><p class="soft" style="margin:6px 0 14px">Guarda tu progreso y tus canciones, sin el audio. Sirve para pasarlos a otro navegador.</p><div class="row"><button id="aj-cp">${Ico('copy')}Copiar</button>${/claude/.test(location.hostname) ? '' : '<button id="aj-dl">Descargar</button>'}</div><textarea id="aj-t" style="margin-top:14px;min-height:90px" aria-label="Copia para recuperar" placeholder="Pega aquí una copia para recuperarla"></textarea><div class="row" style="margin-top:8px"><button id="aj-r">Recuperar</button><label style="display:inline-flex;min-height:48px;align-items:center;font-weight:700;cursor:pointer;color:var(--link)">Elegir archivo<input type="file" id="aj-f" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label></div></section>
  <section class="card"><h2>Privacidad</h2><p class="soft" style="margin-top:6px">Tus audios y lo que oye el micrófono se analizan en tu dispositivo y no se suben. Al buscar o añadir una canción, su título y su artista se consultan en los catálogos de Apple, MusicBrainz, AcousticBrainz o GetSongBPM. Si identificas un audio, se envía a AcoustID una huella numérica, no el sonido. Las capturas, los PDF y las letras que traduces no salen de este dispositivo. Si entras con tu cuenta, se guardan en la nube tus respuestas, las letras y acordes de tus canciones y tus ajustes, además del correo y el nombre que da GitHub. Otras personas no pueden leerlos, aunque quien administra la app tiene acceso técnico a la base de datos. Puedes borrarlos cuando quieras. No hay anuncios ni seguimiento.</p></section><section class="card"><h2>Créditos</h2><p class="soft" style="margin-top:6px">Piano: Salamander Grand Piano, de Alexander Holm. Guitarra: tonejs-instruments, de Nicholaus Brosowsky. Ambos con licencia <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>, recortados. Acordes: ChordNet, de Music X Lab. Posturas: chords-db. Partituras: alphaTab. Pistas: Spleeter, de Deezer. Capturas en PDF: PDF.js. Traducción: Firefox Translations, de Mozilla.</p></section></div>`;
  paint(); if ($('aj-app')) $('aj-app').onclick = Instalar.abre; $('aj-x').onclick = close; $('aj-x').focus({ preventScroll:true });
  $('aj-cp').onclick = async () => { const t = backup(); try { await navigator.clipboard.writeText(t); Aviso('Copia hecha. Pégala en un sitio seguro o en el otro dispositivo.'); } catch { $('aj-t').value = t; $('aj-t').select(); Aviso('Copia el texto seleccionado.'); } };
  if ($('aj-dl')) $('aj-dl').onclick = () => { const u = URL.createObjectURL(new Blob([backup()], { type:'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'copia-batuta.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  $('aj-r').onclick = () => { const m = restore($('aj-t').value); $('aj-t').value = ''; Aviso(m); Oido.refresh(); }; $('aj-f').onchange = async e => { const f = e.target.files[0]; if (f) { Aviso(restore(await f.text())); Oido.refresh(); } e.target.value = ''; };
}
function close() { if (box) box.hidden = true; document.body.style.overflow = ''; }
addEventListener('keydown', e => { if (e.key === 'Escape' && box && !box.hidden) close(); });
for (const b of document.querySelectorAll('[data-aj]')) b.onclick = open;

function start(lib) {
  if (!lib || typeof CONFIG !== 'object' || !CONFIG.url) return; cli = lib.createClient(CONFIG.url, CONFIG.clave, { auth:{ flowType:'pkce', storageKey:'batuta.sesion' } });
  cli.auth.onAuthStateChange((ev, ses) => { const was = user?.id; user = ses?.user || null; paint(); if (user && user.id !== was) setTimeout(sync, 0); });
  addEventListener('online', sync); document.addEventListener('visibilitychange', () => { if (user) document.hidden ? (clearTimeout(timer), sync()) : sync(); });
}
if (typeof CONFIG === 'object' && CONFIG.url) { const s = document.createElement('script'); s.src = 'lib/supabase.js'; s.onload = () => start(window.supabase); document.head.append(s); }
return { open, close, sync, start, backup, restore, mergeSongs, soon };
})();
