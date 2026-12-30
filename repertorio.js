// Buscar canciones y ficha de datos: título, artista, tono, tempo…
const Repertorio = (() => {
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';'), C = Canciones, DENTRO = /claude/.test(location.hostname);
const enc = encodeURIComponent, cifra = q => 'https://www.cifraclub.com.br/?q='+enc(q), tune = q => 'https://tunebat.com/Search?q='+enc(q);
const ES = ['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'], camelot = k => ((((k.r+(k.minor ? 3 : 0))*7+7)%12)+1)+(k.minor ? 'A' : 'B');
const json = async u => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(u, { signal:c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
let ficha = null, res = [];

async function busca(q, pais = 'ES', n = 8) { // catálogo de Apple; si falla, MusicBrainz
  try { const d = await json('https://itunes.apple.com/search?entity=song&limit='+n+'&country='+pais+'&term='+enc(q)); return d.results.map(x => ({ title:x.trackName, artista:x.artistName, album:x.collectionName, anio:(x.releaseDate || '').slice(0, 4), dur:Math.round((x.trackTimeMillis || 0)/1000) })); }
  catch { const d = await json('https://musicbrainz.org/ws/2/recording?fmt=json&limit='+n+'&query='+enc(q.replace(/[+\-&|!(){}\[\]^"~*?:\\/]/g, ' '))); return d.recordings.map(x => ({ title:x.title, artista:(x['artist-credit'] || []).map(a => a.name+(a.joinphrase || '')).join(''), album:x.releases?.[0]?.title, anio:(x['first-release-date'] || '').slice(0, 4), dur:Math.round((x.length || 0)/1000) })); }
}
async function tono(f) { // GetSongBPM: solo si hay clave en config.js
  if (typeof CONFIG !== 'object' || !CONFIG.getsong || DENTRO) return null; const key = 'api_key='+enc(CONFIG.getsong);
  try { const d = await json(`https://api.getsong.co/search/?${key}&type=both&limit=5&lookup=`+enc(`song:${f.title} artist:${f.artista}`)); if (!Array.isArray(d.search) || !d.search.length) return null; let s = d.search[0]; if (!s.key_of || !s.tempo) s = (await json(`https://api.getsong.co/song/?${key}&id=`+enc(s.id))).song || s;
    const k = s.key_of && C.parse(s.key_of), bpm = Math.round(+s.tempo); return { key:k ? { r:k.r, minor:/^m(?!aj)/.test(k.q) } : null, bpm:bpm > 20 && bpm < 400 ? bpm : null }; } catch { return null; }
}
/* ---------- Pegar o buscar una cifra ---------- */
// Ficha que espera su cifra: se comparte o se copia el enlace primero y la cifra después
const espera = f => Datos.set('pendiente', f && { ...f, t:Date.now() }), pendiente = () => { const p = Datos.get('pendiente', null); return p && Date.now()-p.t < 36e5 ? p : null; };
const misma = (a, b) => Cifra.norma(a.title) === Cifra.norma(b.title) && (!a.artista || !b.artista || Cifra.norma(a.artista) === Cifra.norma(b.artista));
const guardadas = f => Datos.get('songs', []).filter(s => f.enlace && s.info?.enlace === f.enlace || f.title && misma(f, { title:s.title, artista:s.info?.artista }));
const hueca = s => s && s.lines && !s.lines.length && !s.docs?.length;
let hueco = null, leida = null, tq, turno = 0; // hueco: canción que solo tiene ficha y va a recibir la cifra
const enlacesEnCurso = new Set();
const INFO = 'Copia la página de la cifra, o su enlace, y pulsa Pegar. Relleno yo el título, el artista, el tono y lo demás.';
const info = (t, bien) => { $('c-info').textContent = t; $('c-info').classList.toggle('bien', !!bien); };
const enlaza = () => { $('cc').href = leida?.enlace || cifra([$('c-tit').value, $('c-art').value].join(' ').trim()); $('cc').textContent = leida?.enlace ? 'Abrir en Cifra Club' : 'Buscar en Cifra Club'; };
const campos = f => { if (f.title) $('c-tit').value = f.title; if (f.artista) $('c-art').value = f.artista; enlaza(); };
function abreCifra(s) { // s: rellenar una canción que ya tiene ficha
  hueco = s || null; leida = null; ficha = null; $('res').innerHTML = ''; $('fq').reset(); $('paste').value = Datos.get('draft', ''); const p = !s && pendiente(); if (s) { leida = { enlace:s.info?.enlace }; campos({ title:s.title, artista:s.info?.artista }); } else if (p) { leida = { enlace:p.enlace }; campos(p); } enlaza(); info(INFO); if (!$('p-cifra').open) Panel.abre('p-cifra'); $('pega').focus({ preventScroll:true });
}
document.addEventListener('click', e => { if (e.target.closest('[data-panel=p-cifra]')) abreCifra(); });
async function procesa(t) { // lo pegado: si trae título y acordes, se guarda sin preguntar nada más
  if (Cifra.deListaEnlace(t)) { Biblioteca.trae({ texto:t, html:'' }); return; }
  let m = Cifra.lee(t), n = C.cuenta(m.texto), traida = null;
  if (!n && m.title && m.enlace && typeof CONFIG === 'object' && CONFIG && CONFIG.scraper && !DENTRO) {
    if (enlacesEnCurso.has(m.enlace)) return;
    enlacesEnCurso.add(m.enlace); info('Trayendo la cifra de Cifra Club… puede tardar unos segundos.', 1);
    try { traida = await Cifra.desdeEnlace(m.enlace); } finally { enlacesEnCurso.delete(m.enlace); }
    if (traida && C.cuenta(traida.texto) > 1) { m = { ...m, ...traida, title:traida.title || m.title, artista:traida.artista || m.artista, tono:traida.tono || m.tono, enlace:traida.enlace || m.enlace }; n = C.cuenta(m.texto); }
  }
  if (m.title) leida = traida || m; else if (n) leida = { ...leida, ...m, title:'', artista:'', enlace:m.enlace || leida?.enlace }; if (m.title) { ficha = null; campos(m); }
  if (n) { $('paste').value = m.texto; Datos.set('draft', m.texto); if ($('c-tit').value.trim()) return guarda(); info(`Tengo la cifra, con ${n} acordes. ¿Qué canción es? Escribe el título y elígela.`, 1); $('c-tit').focus(); return; }
  if (m.title) { $('paste').value = ''; espera({ title:m.title, artista:m.artista, enlace:m.enlace, aprox:m.aprox }); return info(`Es «${m.title}», de ${m.artista || 'artista desconocido'}. Ahora copia la cifra y vuelve a pulsar Pegar.`, 1); }
  info('No veo acordes en ese texto. Tienen que ir en su propia línea, encima de la letra, o entre corchetes.');
}
function guarda() {
  const t = $('paste').value, m = Cifra.lee(t), title = $('c-tit').value.trim(), artista = $('c-art').value.trim(); if (!C.cuenta(m.texto)) { info(t.trim() ? 'No veo acordes en ese texto. Tienen que ir en su propia línea, encima de la letra, o entre corchetes.' : 'Falta la cifra. Cópiala y pulsa Pegar.'); return $('p-cifra').scrollTo({ top:0, behavior:suave() }); }
  const f = { ...m, tono:m.tono || leida?.tono || '', enlace:m.enlace || leida?.enlace, title:title || m.title, artista:artista || m.artista, ...(ficha && misma(ficha, { title, artista }) && { album:ficha.album, anio:ficha.anio }) }; añade(f, hueco && (!leida?.title || misma(leida, { title:hueco.title, artista:hueco.info?.artista })) ? hueco : guardadas(f).find(hueca) || hueco);
}
function añade(f, en) { // guarda, abre la letra y completa la ficha por detrás
  Panel.cierra(); const s = C.cifra(f, en); if (!s) return; Datos.set('draft', ''); espera(null); hueco = leida = ficha = null; Lector.open(); if (!f.title && !en?.title) Aviso(`Guardada como «${s.title}». Toca el título para cambiárselo.`); else auto(s); return s;
}
async function auto(s) { if (enCurso.has(s)) return; enCurso.add(s); try { await completaSola(s); } finally { enCurso.delete(s); } }
const enCurso = new WeakSet();
const cifrasEnCurso = new Set();
async function traeSola(s) {
  if (!s || !hueca(s) || !s.info?.enlace || !CONFIG.scraper || DENTRO || !navigator.onLine || cifrasEnCurso.has(s.id)) return;
  cifrasEnCurso.add(s.id);
  try { const f = await Cifra.desdeEnlace(s.info.enlace); if (f && C.cuenta(f.texto) > 1 && hueca(s)) añade({ ...f, title:f.title || s.title, artista:f.artista || s.info?.artista }, s); }
  finally { cifrasEnCurso.delete(s.id); }
}
async function completaSola(s) { // corrige tildes y añade álbum, año y tempo; nunca pisa lo que se haya escrito a mano
  if (DENTRO || !navigator.onLine || !s.title) return; const t0 = s.title, a0 = s.info?.artista || '', q = t0+' '+a0, corto = x => Cifra.norma(String(x).replace(/\s*[([].*$|\s+-\s+.*$/, '')), T = corto(t0) || Cifra.norma(t0), A = Cifra.norma(a0);
  const casa = L => { const v = L.filter(x => corto(x.title) === T && (!A || [Cifra.norma(x.artista)].some(y => y === A || y.startsWith(A+' ') || y.endsWith(' '+A)))); const e = v.filter(x => Cifra.norma(x.title) === Cifra.norma(t0)), w = e.length ? e : v; return w.filter(x => x.anio).sort((x, y) => x.anio-y.anio)[0] || w[0]; }; // mejor la original que un directo
  let x; if (a0) try { x = casa(await busca(q, 'ES', 25)) || casa(await busca(q, 'BR', 25)); } catch {}
  const pon = () => { C.guardaEn(s); if (C.song() === s) { C.draw(); if (!Panel.abierto('p-ficha')) pinta(); Lector.titulo(); } };
  if (x && s.title === t0 && (s.info?.artista || '') === a0) { if (Cifra.norma(x.title) === Cifra.norma(t0)) s.title = x.title; if (Cifra.norma(x.artista) === A) s.info = { ...s.info, artista:x.artista }; s.info = { ...s.info, album:s.info?.album || x.album, anio:s.info?.anio || x.anio }; pon(); }
  if (!s.bpm || !s.key) try { const e = await estima({ title:s.title, artista:s.info?.artista }); s.info = { ...s.info, bus:1 }; C.guardaEn(s); if (e) { if (!s.key && s.lines && !s.lines.length) s.key = e.key; if (!s.bpm && e.bpm) { s.bpm = e.bpm; s.info = { ...s.info, est:1 }; } pon(); } } catch {}
}
async function portapapeles() { // { texto, html, imagen }, o null si el navegador no deja
  const o = { texto:'', html:'' }; try { for (const i of await navigator.clipboard.read()) { const de = async t => i.types.includes(t) ? (await i.getType(t)).text() : ''; o.texto ||= await de('text/plain'); try { o.html ||= await de('text/html'); } catch {} const k = i.types.find(x => x.startsWith('image/')); if (k) o.imagen = await i.getType(k); } } catch { return null; } return o;
}
const esLista = (texto, html) => !C.cuenta(Cifra.lee(texto).texto) && Biblioteca.deLista(texto, html).length > 1;
async function lee() { // del portapapeles: texto o captura
  const p = await portapapeles(); if (!p) { $('paste').focus(); return info('El navegador no me deja leer lo copiado. Pégalo tú en el recuadro de abajo.'); }
  if (p.imagen && !p.texto) return void adjunta([p.imagen]); if (!p.texto.trim()) return info('No hay nada copiado.'); if (esLista(p.texto, p.html)) return Biblioteca.trae(p); procesa(p.texto);
}
$('pega').onclick = lee; $('f-pega').onclick = () => { abreCifra(C.song()); lee(); };
$('paste').addEventListener('paste', e => { const t = e.clipboardData?.getData('text/plain'); if (t && !$('paste').value.trim()) { e.preventDefault(); procesa(t); } }); $('paste').addEventListener('input', () => Datos.set('draft', $('paste').value));
document.addEventListener('paste', e => { if ($('s-canciones').hidden || C.vista() !== 'lista' || document.querySelector('dialog[open]') || e.target.closest?.('input,textarea')) return; const f = [...(e.clipboardData?.files || [])], t = e.clipboardData?.getData('text/plain'); const h = e.clipboardData?.getData('text/html') || ''; if (t?.trim()) { if (esLista(t, h)) return Biblioteca.trae({ texto:t, html:h }); abreCifra(); procesa(t); } else if (f.length) adjunta(f); }); // Ctrl+V sin abrir nada
$('fq').onsubmit = e => { e.preventDefault(); guarda(); };
for (const i of ['c-tit','c-art']) $(i).addEventListener('input', () => { ficha = null; leida = leida && { ...leida, enlace:'' }; enlaza(); clearTimeout(tq); tq = setTimeout(sugiere, 450); });
async function sugiere() {
  const q = [$('c-tit').value, $('c-art').value].join(' ').trim(), n = ++turno; if (DENTRO || $('c-tit').value.trim().length < 3) return void ($('res').innerHTML = ''); let L; try { L = await busca(q); } catch { if (n === turno) $('res').innerHTML = '<p class="soft">Sin conexión con el catálogo. Puedes escribir los datos a mano.</p>'; return; } if (n !== turno) return;
  const ya = new Set(); res = L.filter(x => { const k = Cifra.norma(x.title+'|'+x.artista); return !ya.has(k) && ya.add(k); }).slice(0, 4); $('res').innerHTML = res.map((x, i) => `<button type="button" data-r="${i}"><b>${esc(x.title)}</b><small>${esc([x.artista, x.anio].filter(Boolean).join(', '))}</small></button>`).join('');
}
$('res').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; ficha = res[b.dataset.r]; campos(ficha); $('res').innerHTML = ''; if ($('paste').value.trim()) return guarda(); espera({ title:ficha.title, artista:ficha.artista }); info(`«${ficha.title}», de ${ficha.artista}. Ahora búscala en Cifra Club, copia la cifra y pulsa Pegar.`, 1); };

async function estima(f) { // AcousticBrainz: análisis automáticos abiertos (CC0), por votación entre las grabaciones
  const m = async q => { for (let i = 0; ; i++) try { return await json('https://musicbrainz.org/ws/2/recording?fmt=json&limit=25&query='+enc(q)); } catch (e) { if (i) throw e; await new Promise(r => setTimeout(r, 1500)); } }, lim = s => s.replace(/["\\]/g, ' ').replace(/\s*[([-].*(remaster|live|version|directo|vivo).*$/i, '');
  const d = await m(`recording:"${lim(f.title)}"`+(f.artista ? ` AND artist:"${lim(f.artista)}"` : '')), ids = (d.recordings || []).map(x => x.id); if (!ids.length) return null;
  const a = await json('https://acousticbrainz.org/api/v1/low-level?recording_ids='+ids.join(';')+'&features=rhythm.bpm;tonal.key_key;tonal.key_scale;tonal.key_strength'), v = new Map(), b = []; for (const k in a) for (const j in a[k]) { const t = a[k][j]?.tonal, r = a[k][j]?.rhythm?.bpm; if (t?.key_key) { const c = t.key_key+(t.key_scale === 'minor' ? 'm' : ''); v.set(c, (v.get(c) || 0)+(t.key_strength || .1)); } if (r > 20) b.push(r); }
  if (!v.size) return null; const c = C.parse([...v].sort((x, y) => y[1]-x[1])[0][0]); b.sort((x, y) => x-y); return { key:{ r:c.r, minor:c.q === 'm' }, bpm:b.length ? Math.round(b[b.length>>1]) : null, n:b.length };
}
async function identifica(s) { // AcoustID: reconoce archivos enteros, no el micrófono
  const a = C.original(), u = Datos.get('acoustid', ''); if (!a) throw new Error('audio'); const { processAudioFile } = await import('./lib/huella.js'); let fp; for await (const x of processAudioFile(await a.arrayBuffer())) fp = x;
  const r = await fetch('https://api.acoustid.org/v2/lookup', { method:'POST', body:new URLSearchParams({ client:CONFIG.acoustid, ...(u && { user:u }), duration:Math.round(s.dur), fingerprint:fp, meta:'recordings releasegroups', format:'json' }) }), d = await r.json(); if (d.status !== 'ok') throw new Error(/user/i.test(d.error?.message) ? 'clave' : 'servicio');
  const o = new Map(); for (const x of d.results || []) for (const y of x.recordings || []) if (y.title) { const art = (y.artists || []).map(z => z.name+(z.joinphrase || '')).join(''); o.has(y.title+art) || o.set(y.title+art, { title:y.title, artista:art, album:y.releasegroups?.[0]?.title || '', anio:'' }); } return [...o.values()].slice(0, 5);
}
/* ---------- Capturas y PDF: se quedan en este dispositivo ---------- */
const esDoc = f => /^image\/|^application\/pdf$/.test(f.type) || Partitura.es(f);
async function adjunta(files, s) {
  files = [...files].filter(esDoc); if (!files.length) return Aviso('Elige una imagen, un PDF, un MusicXML o un archivo de Guitar Pro.'); const nueva = !s, abierta = $('p-cifra').open, f = nueva && (ficha || abierta && $('c-tit').value.trim() && { title:$('c-tit').value.trim(), artista:$('c-art').value.trim() }); Panel.cierra(); s ||= { id:String(Date.now()), title:f?.title || files[0].name?.replace(/\.[^.]+$/, '') || 'Captura', lines:[], ...(f && { info:{ artista:f.artista, album:f.album, anio:f.anio } }) };
  const docs = [...(s.docs || [])]; try { for (const x of files) { const id = 'doc.'+s.id+'.'+Math.random().toString(36).slice(2, 9); await C.idb('readwrite', t => t.put(x, id)); docs.push({ id, pdf:x.type === 'application/pdf', ...(Partitura.es(x) && { part:1 }) }); } } catch { return Aviso('No hay sitio en este navegador para guardarlo.'); }
  s.docs = docs; if (nueva) C.open(s); C.save(); C.lista(); pinta(); Lector.open(); Aviso('Guardado en este dispositivo.');
}
async function verDocs(box, s) { // las páginas, una debajo de otra
  box.innerHTML = ''; for (const d of s.docs || []) { const w = document.createElement('figure'); box.append(w); let b = null; try { b = await C.idb('readonly', t => t.get(d.id)); } catch {} if (!box.isConnected) return;
    if (!b) w.innerHTML = '<p class="soft">Esta captura está guardada en otro dispositivo.</p>';
    else if (d.part) { const h = document.createElement('div'); h.className = 'parti'; w.append(h); try { const r = await Partitura.dibuja(h, new Uint8Array(await b.arrayBuffer())); if (r.pistas.length > 1) { const s2 = document.createElement('select'); s2.setAttribute('aria-label', 'Instrumento'); s2.innerHTML = r.pistas.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join(''); s2.onchange = () => r.pon(+s2.value); w.prepend(s2); } } catch (e) { console.warn(e); h.innerHTML = '<p class="soft">No se ha podido leer esta partitura.</p>'; } }
    else if (!d.pdf) { const i = new Image(), u = URL.createObjectURL(b); i.onload = i.onerror = () => URL.revokeObjectURL(u); i.alt = 'Página guardada de '+s.title; i.src = u; w.append(i); }
    else try { const P = await import('./lib/pdf.min.mjs'); P.GlobalWorkerOptions.workerSrc = new URL('lib/pdf.worker.min.mjs', location.href).href; const doc = await P.getDocument({ data:await b.arrayBuffer(), isEvalSupported:false }).promise;
      for (let n = 1; n <= Math.min(doc.numPages, 40); n++) { if (!box.isConnected) return; const pg = await doc.getPage(n), v1 = pg.getViewport({ scale:1 }), v = pg.getViewport({ scale:Math.min(2400, box.clientWidth*Math.min(2, devicePixelRatio || 1))/v1.width }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Página ${n}`); w.append(c); await pg.render({ canvasContext:c.getContext('2d'), viewport:v }).promise; } } catch (e) { console.warn(e); w.innerHTML = '<p class="soft">No se ha podido abrir este PDF.</p>'; }
    const q = document.createElement('button'); q.innerHTML = Ico('bin')+'Quitar'; q.onclick = () => { s.docs = s.docs.filter(x => x !== d); C.save(); w.remove(); const t = setTimeout(() => C.idb('readwrite', t => t.delete(d.id)).catch(() => {}), 6500); Aviso('Página quitada.', () => { clearTimeout(t); s.docs = [...s.docs, d]; C.save(); verDocs(box, s); }); }; w.append(q); }
}
const olvida = s => (s?.docs || []).forEach(d => C.idb('readwrite', t => t.delete(d.id)).catch(() => {}));
$('capt').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) adjunta(f); };
async function recibido() { // lo que llega con «Compartir» en el móvil
  if (location.hash !== '#compartido') return; history.replaceState(null, '', location.pathname+'#canciones'); dispatchEvent(new Event('hashchange')); let c, r, f; try { c = await caches.open('batuta-recibido'); r = await c.match('texto'); f = await c.match('archivo'); await caches.delete('batuta-recibido'); } catch { return; }
  if (f) { const b = await f.blob(), n = decodeURIComponent(f.headers.get('x-nombre') || 'Compartido'), file = new File([b], n, { type:b.type }); return esDoc(file) ? adjunta([file]) : C.carga(file); }
  if (!r) return; const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = { texto:t }; }
  const lista = d?.enlace || d?.texto || ''; if (Cifra.deListaEnlace(lista)) { Biblioteca.trae({ texto:lista, html:'' }); return; }
  const m = Cifra.compartido(d || {}), p = pendiente();
  if (m.enlace && !C.cuenta(m.texto) && !guardadas(m).some(s => !hueca(s))) { // solo llegó el enlace: traer la cifra entera
    abreCifra(); campos(m); info('Trayendo la cifra de Cifra Club… puede tardar unos segundos.', 1);
    const traida = await Cifra.desdeEnlace(m.enlace);
    if (traida && C.cuenta(traida.texto) > 1) { m.texto = traida.texto; m.tono = traida.tono || m.tono; m.title = traida.title || m.title; m.artista = traida.artista || m.artista; delete m.aprox; }
    else Panel.cierra();
  }
  if (C.cuenta(m.texto) > 1) { // la cifra entera; si antes llegó su enlace, completa esa ficha
    const f = m.title ? m : { ...m, title:p?.title || '', artista:p?.artista || '', enlace:p?.enlace }; if (f.title) return añade(f, guardadas(f).find(hueca)); abreCifra(); return procesa(m.texto); }
  if (m.title) { const ya = guardadas(m); if (ya[0]) { await C.abre(ya[0].id); if (hueca(ya[0])) espera(m); return Aviso(hueca(ya[0]) ? 'Ya tenías la ficha. Falta la cifra.' : 'Esta canción ya la tienes.'); }
    espera(m); C.open({ id:String(Date.now()), title:m.title, lines:[], info:{ artista:m.artista, ...(m.enlace && { enlace:m.enlace }) } }); C.save(); C.lista(); return auto(C.song()); }
  abreCifra(); $('paste').value = m.texto; info('No he encontrado una cifra en lo que has compartido. Comparte la página de la canción, o selecciona la letra con sus acordes.');
}
addEventListener('hashchange', recibido); addEventListener('load', recibido);

/* ---------- Ficha ---------- */
async function completa(s, f) { if (f) { s.title = f.title; s.info = { ...s.info, artista:f.artista, album:f.album, anio:f.anio }; } const t = await tono({ title:s.title, artista:s.info?.artista || '' }); if (t) { if (t.key) s.key = t.key; if (t.bpm) s.bpm = t.bpm; s.info = { ...s.info, gs:1 }; } if (C.song() === s) { C.save(); C.draw(); pinta(); } return !!t; }
const nomK = k => C.nomTono({ key:k })+(k.minor ? ' menor' : ' mayor');
function deriva() { // lo calculado, sin rehacer los campos que se están editando
  const s = C.song(), i = s.info || {}, q = [s.title, i.artista].filter(Boolean).join(' '), k = s.key && { r:((s.key.r+s.tr)%12+12)%12, minor:s.key.minor };
  $('d-k').textContent = k ? `Relativo: ${C.nomTono({ ...s, key:{ r:(s.key.r+(k.minor ? 3 : 9))%12, minor:!k.minor } })} ${k.minor ? 'mayor' : 'menor'}. Camelot: ${camelot(k)}.` : ''; $('d-t').href = tune(q); $('d-c').href = i.enlace || cifra(q);
}
function pinta() {
  const s = C.song(), d = $('dbody'); if (!d) return; const i = s.info || {};
  const f = (n, l, v, x = '') => `<label class="f"><span>${l}</span><input type="text" data-f="${n}" value="${esc(v)}" ${x}></label>`;
  d.innerHTML = `<div class="dg">${f('title', 'Título', s.title)}${f('artista', 'Artista', i.artista)}${f('album', 'Álbum', i.album)}${f('anio', 'Año', i.anio, 'inputmode="numeric"')}<label class="f"><span>Tono original</span><select data-f="key">${s.key ? '' : '<option value="">Sin tono</option>'}${ES.flatMap((_, r) => [0, 1].flatMap(m => [...new Set([C.tabla(false)[r], C.tabla(true)[r]])].map((n, j, a) => `<option value="${r},${m}${a.length > 1 ? ','+j : ''}" ${s.key && s.key.r === r && !!s.key.minor === !!m && (a.length < 2 || n === C.nomTono(s, 0)) ? 'selected' : ''}>${n} ${m ? 'menor' : 'mayor'}</option>`))).join('')}</select></label>${f('bpm', 'Pulsos por minuto', s.bpm || '', 'inputmode="numeric"')}</div>
  <p class="soft" id="d-k" style="margin:12px 0"></p><div class="row"><button id="d-b">Buscar sus datos</button><button id="d-e">Estimar tono y tempo</button>${!s.lines && C.original() && CONFIG.acoustid && !DENTRO ? '<button id="d-i">¿Qué canción es?</button>' : ''}<a class="bt2" id="d-t" target="_blank" rel="noopener">Ver en Tunebat</a><a class="bt2" id="d-c" target="_blank" rel="noopener">Ver en Cifra Club</a><label class="bt2">Añadir captura o partitura<input type="file" id="d-f" accept="image/*,application/pdf,.gp,.gp3,.gp4,.gp5,.gpx,.musicxml,.mxl,.xml" multiple hidden></label></div><div id="d-r" class="res"></div>${i.est ? '<p class="soft" style="margin-top:12px">Tempo estimado por ordenador en AcousticBrainz. Corrígelo si no cuadra.</p>' : ''}${i.gs ? '<p class="soft" style="margin-top:12px">Tono y tempo de <a href="https://getsongbpm.com" target="_blank" rel="noopener">GetSongBPM.com</a></p>' : ''}`;
  deriva(); $('d-f').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) adjunta(f, s); }; $('d-e').onclick = async () => { if (DENTRO) return Aviso('La búsqueda funciona en la versión publicada de Batuta.'); const r = $('d-r'); r.innerHTML = '<p class="soft" role="status">Buscando…</p>'; r.onclick = null; let e; try { e = await estima({ title:s.title, artista:s.info?.artista }); } catch { return void (r.innerHTML = '<p class="soft">El catálogo no responde. Prueba dentro de un momento.</p>'); } if (C.song() !== s) return;
    if (!e) return void (r.innerHTML = '<p class="soft">No hay datos de esta canción. Comprueba el título y el artista.</p>'); r.innerHTML = `<p>Estimación: <b>${nomK(e.key)}</b>${e.bpm ? `, <b>${e.bpm}</b> pulsos/min` : ''}.</p><p class="soft">Calculado por ordenador en AcousticBrainz con ${e.n} ${e.n === 1 ? 'grabación' : 'grabaciones'}. Puede confundir el tono con su relativo.</p><button id="d-u">Usar estos datos</button>`; $('d-u').onclick = () => { s.key = e.key; if (e.bpm && s.lines) s.bpm = e.bpm; C.save(); C.draw(); pinta(); }; };
  if ($('d-i')) $('d-i').onclick = async () => { const r = $('d-r'); r.innerHTML = '<p class="soft" role="status">Escuchando…</p>'; let L; try { L = await identifica(s); } catch (e) { if (e.message !== 'clave') return void (r.innerHTML = '<p class="soft">No se ha podido identificar. Comprueba la conexión.</p>');
      r.innerHTML = '<p class="soft">AcoustID pide que cada persona use su propia clave gratuita. Se guarda solo en este dispositivo.</p><div class="row"><input type="text" id="d-k2" aria-label="Clave de AcoustID" placeholder="Tu clave de AcoustID" style="flex:1 1 180px"><button id="d-ok">Guardar</button><a class="bt2" href="https://acoustid.org/" target="_blank" rel="noopener">Conseguirla</a></div>'; return void ($('d-ok').onclick = () => { Datos.set('acoustid', $('d-k2').value.trim()); $('d-i').click(); }); }
    r.innerHTML = L.length ? L.map((x, j) => `<button data-j="${j}"><b>${esc(x.title)}</b><small>${esc([x.artista, x.album].filter(Boolean).join(', '))}</small></button>`).join('') : '<p class="soft">No la reconozco.</p>'; r.onclick = e => { const j = e.target.closest('[data-j]')?.dataset.j; if (j != null) completa(s, L[j]); }; };
  $('d-b').onclick = async () => { const q = [s.title, s.info?.artista].filter(Boolean).join(' '); if (DENTRO) return Aviso('La búsqueda funciona en la versión publicada de Batuta.'); const r = $('d-r'); r.innerHTML = '<p class="soft" role="status">Buscando…</p>'; let L; try { L = await busca(q); } catch { return void (r.innerHTML = '<p class="soft">No se ha podido buscar. Comprueba la conexión.</p>'); } if (C.song() !== s) return;
    r.innerHTML = L.length ? L.slice(0, 5).map((x, j) => `<button data-j="${j}"><b>${esc(x.title)}</b><small>${esc([x.artista, x.album, x.anio].filter(Boolean).join(', '))}</small></button>`).join('') : '<p class="soft">No he encontrado nada con ese nombre. Cambia el título y prueba otra vez.</p>'; r.onclick = e => { const j = e.target.closest('[data-j]')?.dataset.j; if (j != null) completa(s, L[j]); }; };
}
document.addEventListener('click', e => { if (e.target.closest('[data-ficha]')) edita(); });
function edita() { pinta(); Panel.abre('p-ficha'); }
$('dbody').addEventListener('change', e => { const n = e.target.dataset.f, v = e.target.value.trim(), s = C.song(); if (!n) return;
  if (n === 'title') { if (v) s.title = v; } else if (n === 'key') { if (v) { const [r, m, b] = v.split(','); s.key = { r:+r, minor:m === '1' }; if (b) C.escribe(b === '1', 0); } } else if (n === 'bpm') { const b = Math.round(+v.replace(',', '.')); if (b > 20 && b < 400) { s.bpm = b; if (s.info) delete s.info.est; } } else s.info = { ...s.info, [n]:v }; C.save(); C.draw(); deriva(); Lector.titulo(); });
C.alAbrir.push(s => { pinta(); traeSola(s); if (!s.lines?.length || s.bpm || !s.info?.artista || s.info.bus) return; setTimeout(() => { if (C.song() === s && !s.bpm && !s.info.bus) auto(s); }, 1500); }); pinta(); // las guardadas sin velocidad la buscan una vez
return { portapapeles, guardadas, hueca, verDocs, olvida, adjunta, completa, camelot, busca, edita };
})();
