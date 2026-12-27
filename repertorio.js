// Buscar canciones y ficha de datos: título, artista, tono, tempo…
const Repertorio = (() => {
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';'), C = Canciones, DENTRO = /claude/.test(location.hostname);
const enc = encodeURIComponent, cifra = q => 'https://www.cifraclub.com.br/?q='+enc(q), tune = q => 'https://tunebat.com/Search?q='+enc(q);
const ES = ['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'], camelot = k => ((((k.r+(k.minor ? 3 : 0))*7+7)%12)+1)+(k.minor ? 'A' : 'B');
const json = async u => { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(u, { signal:c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
let ficha = null, res = [];

async function busca(q) { // catálogo de Apple; si falla, MusicBrainz
  try { const d = await json('https://itunes.apple.com/search?entity=song&limit=8&country=ES&term='+enc(q)); return d.results.map(x => ({ title:x.trackName, artista:x.artistName, album:x.collectionName, anio:(x.releaseDate || '').slice(0, 4), dur:Math.round((x.trackTimeMillis || 0)/1000) })); }
  catch { const d = await json('https://musicbrainz.org/ws/2/recording?fmt=json&limit=8&query='+enc(q.replace(/[+\-&|!(){}\[\]^"~*?:\\/]/g, ' '))); return d.recordings.map(x => ({ title:x.title, artista:(x['artist-credit'] || []).map(a => a.name+(a.joinphrase || '')).join(''), album:x.releases?.[0]?.title, anio:(x['first-release-date'] || '').slice(0, 4), dur:Math.round((x.length || 0)/1000) })); }
}
async function tono(f) { // GetSongBPM: solo si hay clave en config.js
  if (typeof CONFIG !== 'object' || !CONFIG.getsong || DENTRO) return null; const key = 'api_key='+enc(CONFIG.getsong);
  try { const d = await json(`https://api.getsong.co/search/?${key}&type=both&limit=5&lookup=`+enc(`song:${f.title} artist:${f.artista}`)); if (!Array.isArray(d.search) || !d.search.length) return null; let s = d.search[0]; if (!s.key_of || !s.tempo) s = (await json(`https://api.getsong.co/song/?${key}&id=`+enc(s.id))).song || s;
    const k = s.key_of && C.parse(s.key_of), bpm = Math.round(+s.tempo); return { key:k ? { r:k.r, minor:/^m(?!aj)/.test(k.q) } : null, bpm:bpm > 20 && bpm < 400 ? bpm : null }; } catch { return null; }
}
/* ---------- Buscar ---------- */
const links = q => { $('cc').href = cifra(q); };
$('query').addEventListener('input', () => { ficha = null; links($('query').value); }); links('');
$('fq').onsubmit = async e => { e.preventDefault(); const q = $('query').value.trim(); if (!q) return; if (DENTRO) return void ($('res').innerHTML = '<p class="soft">La búsqueda funciona en la versión publicada de Batuta. Aquí puedes abrir Cifra Club y pegar la canción.</p>');
  $('res').innerHTML = '<p class="soft" role="status">Buscando…</p>'; try { res = await busca(q); $('res').innerHTML = res.length ? res.map((x, i) => `<button data-r="${i}" aria-pressed="false"><b>${esc(x.title)}</b><small>${esc([x.artista, x.album, x.anio].filter(Boolean).join(', '))}</small></button>`).join('') : '<p class="soft">No he encontrado nada con ese nombre.</p>'; } catch { $('res').innerHTML = '<p class="soft">No se ha podido buscar. Comprueba la conexión.</p>'; } };
$('res').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; ficha = res[b.dataset.r]; $('query').value = ficha.title+' '+ficha.artista; links($('query').value); for (const x of $('res').children) x.setAttribute('aria-pressed', x === b); };
$('pega').onclick = async () => { let t = ''; try { const I = await navigator.clipboard.read(); for (const i of I) { const k = i.types.find(x => x.startsWith('image/')); if (k && !i.types.includes('text/plain')) return adjunta([await i.getType(k)]); if (i.types.includes('text/plain')) t = await (await i.getType('text/plain')).text(); } } catch { $('paste').focus(); return Aviso('Pega el texto en el recuadro con el teclado o manteniendo pulsado.'); } if (!t.trim()) return Aviso('No hay nada copiado.'); $('paste').value = t; $('paste').dispatchEvent(new Event('input')); $('usetext').click(); };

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
// Deja solo la cifra cuando se pega una página entera
function limpia(t) {
  let L = t.replace(/[\u200b-\u200d\u2060\ufeff]/g, '').replace(/\u00a0/g, ' ').replace(/\r/g, '').split('\n'), title = '', artista = ''; const find = (re, d = 0) => L.findIndex((l, i) => i >= d && re.test(l.trim()));
  const a = find(/^pular para o conte[úu]do$/i), z0 = find(/^(composi[çc][ãa]o( de)?\s*:|todos artistas$|colabora[çc][ãa]o e revis[ãa]o)/i, Math.max(0, a)); if (z0 > 0) L = L.slice(0, z0);
  if (a >= 0) { L = L.slice(a+1); const n = L.map((l, i) => [l.trim(), i]).filter(x => x[0]); if (n.length > 1) { title = n[0][0]; artista = n[1][0]; L = L.slice(n[1][1]+1); } const k = L.findIndex(l => /^\s*tom\s*:/i.test(l)); if (k > 0 && k < 40) L = L.slice(k); }
  return { title, artista, texto:L.join('\n').replace(/^\n+/, '').replace(/\n{4,}/g, '\n\n').trimEnd() };
}
/* ---------- Capturas y PDF: se quedan en este dispositivo ---------- */
const esDoc = f => /^image\/|^application\/pdf$/.test(f.type) || Partitura.es(f);
async function adjunta(files, s) {
  files = [...files].filter(esDoc); if (!files.length) return Aviso('Elige una imagen, un PDF, un MusicXML o un archivo de Guitar Pro.'); const nueva = !s, f = nueva && toma(); s ||= { id:String(Date.now()), title:f?.title || $('query').value.trim() || files[0].name?.replace(/\.[^.]+$/, '') || 'Captura', lines:[], ...(f && { info:{ artista:f.artista, album:f.album, anio:f.anio } }) };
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
const toma = () => { const f = ficha; ficha = null; return f; };
$('capt').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) adjunta(f); };
async function recibido() { // lo que llega con «Compartir» en el móvil
  if (location.hash !== '#compartido') return; history.replaceState(null, '', location.pathname+'#canciones'); dispatchEvent(new Event('hashchange')); let c, r, f; try { c = await caches.open('batuta-recibido'); r = await c.match('texto'); f = await c.match('archivo'); await caches.delete('batuta-recibido'); } catch { return; }
  if (f) { const b = await f.blob(), n = decodeURIComponent(f.headers.get('x-nombre') || 'Compartido'), file = new File([b], n, { type:b.type }); return esDoc(file) ? adjunta([file]) : C.carga(file); }
  if (r) { const t = await r.text(); $('tab-text').getAttribute('aria-selected') === 'true' || $('tab-text').click(); if (/^\s*https?:\/\/\S+\s*$/.test(t) || !t.trim()) return Aviso('Ha llegado solo el enlace. Selecciona el texto de la cifra y comparte la selección.'); $('paste').value = t; $('usetext').click(); }
}
addEventListener('hashchange', recibido); addEventListener('load', recibido);

/* ---------- Ficha ---------- */
async function completa(s, f) { if (f) { s.title = f.title; s.info = { artista:f.artista, album:f.album, anio:f.anio }; } const t = await tono({ title:s.title, artista:s.info?.artista || '' }); if (t) { if (t.key) s.key = t.key; if (t.bpm) s.bpm = t.bpm; s.info = { ...s.info, gs:1 }; } if (C.song() === s) { C.save(); C.draw(); pinta(); } return !!t; }
const nomK = k => ES[k.r]+(k.minor ? ' menor' : ' mayor');
function deriva() { // lo calculado, sin rehacer los campos que se están editando
  const s = C.song(), i = s.info || {}, q = [s.title, i.artista].filter(Boolean).join(' '), k = s.key && { r:((s.key.r+s.tr)%12+12)%12, minor:s.key.minor }; $('dsum').textContent = [i.artista, i.anio].filter(Boolean).join(', ');
  $('d-k').textContent = k ? `Relativo: ${ES[(k.r+(k.minor ? 3 : 9))%12]} ${k.minor ? 'mayor' : 'menor'}. Camelot: ${camelot(k)}.` : ''; $('d-t').href = tune(q); $('d-c').href = cifra(q);
}
function pinta() {
  const s = C.song(), d = $('dbody'); if (!d) return; $('datos').hidden = s.id === 'demo'; const i = s.info || {};
  const f = (n, l, v, x = '') => `<label class="f"><span>${l}</span><input type="text" data-f="${n}" value="${esc(v)}" ${x}></label>`;
  d.innerHTML = `<div class="dg">${f('title', 'Título', s.title)}${f('artista', 'Artista', i.artista)}${f('album', 'Álbum', i.album)}${f('anio', 'Año', i.anio, 'inputmode="numeric"')}<label class="f"><span>Tono original</span><select data-f="key">${s.key ? '' : '<option value="">Sin tono</option>'}${ES.flatMap((n, r) => [0, 1].map(m => `<option value="${r},${m}" ${s.key && s.key.r === r && !!s.key.minor === !!m ? 'selected' : ''}>${n} ${m ? 'menor' : 'mayor'}</option>`)).join('')}</select></label>${f('bpm', 'Pulsos por minuto', s.bpm || '', 'inputmode="numeric"')}</div>
  <p class="soft" id="d-k" style="margin:12px 0"></p><div class="row"><button id="d-b">Buscar sus datos</button><button id="d-e">Estimar tono y tempo</button>${!s.lines && C.original() && CONFIG.acoustid && !DENTRO ? '<button id="d-i">¿Qué canción es?</button>' : ''}<a class="bt2" id="d-t" target="_blank" rel="noopener">Ver en Tunebat</a><a class="bt2" id="d-c" target="_blank" rel="noopener">Ver en Cifra Club</a><label class="bt2">Añadir captura o partitura<input type="file" id="d-f" accept="image/*,application/pdf,.gp,.gp3,.gp4,.gp5,.gpx,.musicxml,.mxl,.xml" multiple hidden></label></div><div id="d-r" class="res"></div>${i.gs ? '<p class="soft" style="margin-top:12px">Tono y tempo de <a href="https://getsongbpm.com" target="_blank" rel="noopener">GetSongBPM.com</a></p>' : ''}`;
  deriva(); $('d-f').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) adjunta(f, s); }; $('d-e').onclick = async () => { if (DENTRO) return Aviso('La búsqueda funciona en la versión publicada de Batuta.'); const r = $('d-r'); r.innerHTML = '<p class="soft" role="status">Buscando…</p>'; r.onclick = null; let e; try { e = await estima({ title:s.title, artista:s.info?.artista }); } catch { return void (r.innerHTML = '<p class="soft">El catálogo no responde. Prueba dentro de un momento.</p>'); } if (C.song() !== s) return;
    if (!e) return void (r.innerHTML = '<p class="soft">No hay datos de esta canción. Comprueba el título y el artista.</p>'); r.innerHTML = `<p>Estimación: <b>${nomK(e.key)}</b>${e.bpm ? `, <b>${e.bpm}</b> pulsos/min` : ''}.</p><p class="soft">Calculado por ordenador en AcousticBrainz con ${e.n} ${e.n === 1 ? 'grabación' : 'grabaciones'}. Puede confundir el tono con su relativo.</p><button id="d-u">Usar estos datos</button>`; $('d-u').onclick = () => { s.key = e.key; if (e.bpm && s.lines) s.bpm = e.bpm; C.save(); C.draw(); pinta(); }; };
  if ($('d-i')) $('d-i').onclick = async () => { const r = $('d-r'); r.innerHTML = '<p class="soft" role="status">Escuchando…</p>'; let L; try { L = await identifica(s); } catch (e) { if (e.message !== 'clave') return void (r.innerHTML = '<p class="soft">No se ha podido identificar. Comprueba la conexión.</p>');
      r.innerHTML = '<p class="soft">AcoustID pide que cada persona use su propia clave gratuita. Se guarda solo en este dispositivo.</p><div class="row"><input type="text" id="d-k2" aria-label="Clave de AcoustID" placeholder="Tu clave de AcoustID" style="flex:1 1 180px"><button id="d-ok">Guardar</button><a class="bt2" href="https://acoustid.org/" target="_blank" rel="noopener">Conseguirla</a></div>'; return void ($('d-ok').onclick = () => { Datos.set('acoustid', $('d-k2').value.trim()); $('d-i').click(); }); }
    r.innerHTML = L.length ? L.map((x, j) => `<button data-j="${j}"><b>${esc(x.title)}</b><small>${esc([x.artista, x.album].filter(Boolean).join(', '))}</small></button>`).join('') : '<p class="soft">No la reconozco.</p>'; r.onclick = e => { const j = e.target.closest('[data-j]')?.dataset.j; if (j != null) completa(s, L[j]); }; };
  $('d-b').onclick = async () => { const q = [s.title, s.info?.artista].filter(Boolean).join(' '); if (DENTRO) return Aviso('La búsqueda funciona en la versión publicada de Batuta.'); const r = $('d-r'); r.innerHTML = '<p class="soft" role="status">Buscando…</p>'; let L; try { L = await busca(q); } catch { return void (r.innerHTML = '<p class="soft">No se ha podido buscar. Comprueba la conexión.</p>'); } if (C.song() !== s) return;
    r.innerHTML = L.length ? L.slice(0, 5).map((x, j) => `<button data-j="${j}"><b>${esc(x.title)}</b><small>${esc([x.artista, x.album, x.anio].filter(Boolean).join(', '))}</small></button>`).join('') : '<p class="soft">No he encontrado nada con ese nombre. Cambia el título y prueba otra vez.</p>'; r.onclick = e => { const j = e.target.closest('[data-j]')?.dataset.j; if (j != null) completa(s, L[j]); }; };
}
$('datos').addEventListener('change', e => { const n = e.target.dataset.f, v = e.target.value.trim(), s = C.song(); if (!n) return;
  if (n === 'title') { if (v) s.title = v; } else if (n === 'key') { if (v) { const [r, m] = v.split(','); s.key = { r:+r, minor:m === '1' }; } } else if (n === 'bpm') { const b = Math.round(+v.replace(',', '.')); if (b > 20 && b < 400) s.bpm = b; } else s.info = { ...s.info, [n]:v }; C.save(); C.draw(); deriva(); });
C.alAbrir.push(() => pinta()); pinta();
return { toma, limpia, verDocs, olvida, adjunta, completa, camelot, busca };
})();
