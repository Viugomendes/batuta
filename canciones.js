// Apartado Canciones
{
const $ = i => document.getElementById(i), mod = (a, n = 12) => ((a%n)+n)%n;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';');
const ls = Datos;
// Audio guardado en este navegador
const idb = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open('acordes', 1); o.onupgradeneeded = () => o.result.createObjectStore('audio'); o.onerror = () => no(o.error);
  o.onsuccess = () => { const t = o.result.transaction('audio', mode), r = f(t.objectStore('audio')); t.oncomplete = () => { ok(r.result); o.result.close(); }; t.onerror = t.onabort = () => no(t.error); }; });

/* ---------- Nombres ---------- */
const ES = ['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'], ESb = ['Do','Reb','Re','Mib','Mi','Fa','Solb','Sol','Lab','La','Sib','Si'];
const EN = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'], ENb = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const ROM = ['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'];
const QN = {'':'Mayor',m:'Menor','7':'Séptima',maj7:'Séptima mayor',m7:'Menor séptima',sus4:'Sus4',sus2:'Sus2',dim:'Disminuido',aug:'Aumentado',m7b5:'Semidisminuido',dim7:'Dism. séptima','6':'Sexta',m6:'Menor sexta',add9:'Add9','9':'Novena','5':'Quinta','7sus4':'Séptima sus4',m9:'Menor novena',maj9:'Novena mayor','69':'Seis nueve',mmaj7:'Menor con séptima mayor','7b9':'Séptima ♭9','7#9':'Séptima ♯9',aug7:'Séptima aumentada','13':'Trecena',m11:'Menor oncena','11':'Oncena'};
const opt = Object.assign({ view:'g', nota:'es', simple:'0' }, ls.get('opt', {}));
let song, cur = 0, live = null, url = null, loop = null;
const SIMPLE = {'7':'',maj7:'',m7:'m',sus4:'',sus2:'','6':'',m6:'m',add9:'','9':'',m7b5:'dim',dim7:'dim','5':'','7sus4':'',m9:'m',maj9:'','69':'',mmaj7:'m','7b9':'','7#9':'',aug7:'aug','13':'',m11:'m','11':''};
const simp = c => c && opt.simple === '1' ? { r:c.r, q: SIMPLE[c.q] ?? c.q } : c;
// Sostenidos o bemoles: manda lo que la persona elige para ese tono (s.bem); si no, la armadura, y en los tonos con dos nombres, cómo venía escrita la cifra (s.esc)
const mayorDe = (s, tr = s.tr || 0) => mod(s.key.r+tr+(s.key.minor ? 3 : 0)); // el tono mayor con la misma armadura
function bemoles(s, tr) { const k = mayorDe(s, tr), v = s.bem?.[k]; if (v != null) return v; if (k === mayorDe(s, 0) && (k === 6 || k === 1) && s.esc) return s.esc === 'b'; return [5,10,3,8,1,6].includes(k); }
const tabla = b => opt.nota === 'en' ? b ? ENb : EN : b ? ESb : ES;
function raiz(p, q = '', tr, s = song) { // nombre de una nota dentro de su canción: en Do, Sib y Mib, pero Fa#
  p = mod(p); if (!s?.key) return tabla(s?.esc ? s.esc === 'b' : [1,3,8,10].includes(p) && !/dim|b5/.test(q))[p]; const k = mayorDe(s, tr); const b = bemoles(s, tr); if (b && k === 6 && p === 11) return opt.nota === 'en' ? 'Cb' : 'Dob'; if (b || s.bem?.[k] != null) return tabla(b)[p];
  return tabla([1,3,8,10].includes(mod(p-k)) && !(mod(p-k) !== 10 && /dim|b5/.test(q)))[p];
}
const LET = [['Do','Re','Mi','Fa','Sol','La','Si'],['C','D','E','F','G','A','B']], PASO = [0,1,1,2,2,3,4,4,5,5,6,6];
function sobre(n, i, q = '') { // nota que está i semitonos por encima de n, bien escrita: en Mi mayor, Sol# y no Lab
  const L = LET[opt.nota === 'en' ? 1 : 0], a = L.indexOf(n.replace(/[#b]$/, '')), r = WH[a]+(n.endsWith('#') ? 1 : n.length > 1 && n.endsWith('b') ? -1 : 0);
  const paso = q === '7#9' && i === 3 ? 1 : q === 'dim7' && i === 9 ? 6 : /^aug/.test(q) && i === 8 ? 4 : PASO[i], k = (a+paso)%7; let d = mod(r+i-WH[k]); if (d > 6) d -= 12;
  return Math.abs(d) > 1 ? tabla(d < 0)[mod(r+i)] : L[k]+(d > 0 ? '#' : d ? 'b' : ''); // sin dobles alteraciones
}
function name(c, tr = song.tr, s0 = song) {
  if (!c) return '–'; c = simp(c); let s = c.l ?? c.q;
  if (opt.nota === 'num' && s0.key) { const k = mod(c.r - s0.key.r); let n = ROM[k]; if (/^(m(?!aj)|dim)/.test(c.q)) { n = n.toLowerCase(); s = s.replace(/^m(?!aj)/, ''); } return n + s; }
  const n = raiz(c.r+tr, c.q, tr, s0); return n + s + (c.b != null ? '/' + sobre(n, mod(c.b-c.r), c.q) : '');
}
const suena = c => (c = simp(c)) ? { r:mod(c.r+song.tr), q:Q[c.q] ? c.q : '', n:name(c) } : null; // acorde tal como se oye, para los instrumentos
const plain = c => { const n = raiz(c.r, c.q, 0, null); return n+c.q+(c.b != null ? '/'+sobre(n, mod(c.b-c.r), c.q) : ''); }; // sin depender de la canción abierta
const esCh = l => l.some(t => t.c) && l.every(t => t.c || /^[\s|]*$/.test(t.t));
const hue = c => c ? mod(c.r*7)*30 + 8 : 0;

/* ---------- Posturas ---------- */
const FALTA = {add9:'','9':'7','11':'7','13':'7'}, forma0 = (r, q) => Formas.lista(r, q)[0] || forma0(r, FALTA[q] ?? '');
const eleg = (r, q, s) => { const id = s?.formas?.[r+'|'+q] ?? opt.formas?.[r+'|'+q]; return id && Formas.busca(r, q, id); }; // la elegida en esta canción, o la de todas
function guitar(r, q, s = song) { const x = eleg(r, q, s) || forma0(r, q); return { ...x, open:x.f.includes(0) && Math.max(...x.f) < 5 }; } // s null: sin canción
const enMano = c => { c = simp(c); const r = mod(c.r+song.tr-song.capo), q = Q[c.q] ? c.q : ''; return { r, q, n:name(c), L:Formas.lista(r, q), id:guitar(r, q).id, mano:song.capo ? name({ ...c, b:null }, song.tr-song.capo) : '' }; };
const pinza = (o, k, id, si) => { const F = { ...o.formas }; if (id === si) delete F[k]; else F[k] = id; if (Object.keys(F).length) o.formas = F; else delete o.formas; };
function ponForma(c, id, siempre) { // en esta canción, o como forma habitual de ese acorde
  const { r, q } = enMano(c), k = r+'|'+q; if (siempre) { pinza(opt, k, id, forma0(r, q).id); ls.set('opt', opt); }
  pinza(song, k, id, guitar(r, q, null).id); save(); usados(); lector('tira');
}
const uk = {};
function uke(r, q) { // busca la postura más cómoda
  if (uk[r+q]) return uk[r+q]; const T = [7,0,4,9]; let need = Q[q][0].map(i => mod(r+i)); for (const x of [r, mod(r+7)]) if (need.length > 4) need = need.filter(p => p !== x); let best = null;
  for (let base = 0; base < 9; base++) { const opts = T.map(t => { const l = []; for (const f of new Set([0, base, base+1, base+2, base+3])) if (need.includes(mod(t+f))) l.push(f); if (q === '5') l.push(-1); return l; });
    for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) for (const d of opts[3]) { const f = [a,b,c,d], pcs = new Set(f.flatMap((x,i) => x < 0 ? [] : [mod(T[i]+x)])); if (pcs.size < need.length) continue;
      const on = f.filter(x => x > 0), span = on.length ? Math.max(...on)-Math.min(...on) : 0, v = f.reduce((s, x) => s+(x < 0 ? 5 : x), 0) + on.length*.6 + (span > 2 ? 4 : 0) + Math.max(...f)*.6; if (!best || v < best.v) best = { f, v }; } }
  return uk[r+q] = best || uke(r, /^m(?!aj)/.test(q) ? 'm' : '');
}
function fretSVG({ f, d }, label) { // d: dedos, si se quieren ver
  const n = f.length, W = 120, x0 = 24, gx = 84/(n-1), on = f.filter(x => x > 0), top = Math.max(0,...on) <= 4 ? 1 : Math.min(...on), y0 = 22, gy = 21; let s = '';
  for (let i = 0; i < n; i++) s += `<path d="M${x0+i*gx} ${y0}V${y0+gy*4}" stroke="currentColor" stroke-width="1.3"/>`;
  for (let i = 0; i <= 4; i++) s += `<path d="M${x0} ${y0+i*gy}H${x0+84}" stroke="currentColor" stroke-width="${i === 0 && top === 1 ? 5 : 1.3}"/>`;
  if (top > 1) s += `<text x="${x0-9}" y="${y0+15}" font-size="14" font-weight="800" text-anchor="end" fill="currentColor">${top}</text>`;
  const bar = Math.min(...on), k = f.indexOf(bar), e = f.lastIndexOf(bar), full = f.slice(k).every(x => x !== 0) && e-k >= n-3 && on.length > 3;
  if (d) { for (const a of [1,2,3,4]) { const i = d.indexOf(a), j = d.lastIndexOf(a); if (j > i) s += `<rect x="${x0+i*gx-7.5}" y="${y0+(f[i]-top+.5)*gy-6}" width="${(j-i)*gx+15}" height="12" rx="6" fill="var(--pt,#7440BD)"/>`; } }
  else if (full) s += `<rect x="${x0+k*gx-6}" y="${y0+(bar-top+.5)*gy-6}" width="${(e-k)*gx+12}" height="12" rx="6" fill="var(--pt,#7440BD)"/>`;
  f.forEach((v, i) => { const x = x0+i*gx; if (v < 0) s += `<path d="M${x-4} 7l8 8m0-8l-8 8" stroke="currentColor" stroke-width="1.8"/>`; else if (v === 0) s += `<circle cx="${x}" cy="11" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/>`; else s += `<circle cx="${x}" cy="${y0+(v-top+.5)*gy}" r="${d ? 8.5 : 7.5}" fill="var(--pt,#7440BD)"/>`+(d?.[i] ? `<text x="${x}" y="${y0+(v-top+.5)*gy+4}" font-size="11.5" font-weight="700" text-anchor="middle" fill="var(--card,#fff)">${d[i]}</text>` : ''); });
  return `<svg viewBox="0 0 ${W} 112" role="img" aria-label="${esc(label)}">${s}</svg>`;
}
const WH = [0,2,4,5,7,9,11];
function pianoSVG(lit, root, label, click, from = 0, n = 24) {
  let w = '', b = '', i = 0; for (let m = from; m < from+n; m++) { const on = lit.has(m), fill = on ? (m%12 === root ? '#7440BD' : '#CDAEFF') : null, d = click ? ` data-k="${m}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${ES[m%12]}" style="cursor:pointer"` : '';
    if (WH.includes(m%12)) w += `<rect${d} x="${i++*20+1}" y="1" width="20" height="88" rx="2" fill="${fill || '#fff'}" stroke="#2B1A45"/>`; else b += `<rect${d} x="${i*20-5}" y="1" width="12" height="54" rx="2" fill="${fill || '#2B1A45'}" stroke="#2B1A45"/>`; }
  return `<svg viewBox="0 0 ${n/12*140+2} 90" role="img" aria-label="${esc(label)}">${w}${b}</svg>`;
}
function shape(c, dedos) { // dibujo + nota al pie
  c = simp(c); if (!c || opt.view === 'n') return ['', '']; const r = mod(c.r+song.tr), q = Q[c.q] ? c.q : '', lab = name(c);
  if (opt.view === 'p') { const v = new Set(Q[q][0].map(i => r+i).filter(x => x < 24)); return [pianoSVG(v, r, lab), (n => Q[q][0].map(i => sobre(n, i, q)).join(' · '))(raiz(r, q, song.tr))]; }
  if (opt.view === 'u') return [fretSVG(uke(r, q), lab), ''];
  const g = guitar(mod(r-song.capo), q); return [fretSVG(dedos ? g : { f:g.f }, lab), song.capo ? `Postura de ${name({ ...c, b:null }, song.tr-song.capo)} con cejilla ${song.capo}` : ''];
}

/* ---------- Pintar ---------- */
const seq = () => song.lines ? song.lines.flat().filter(t => t.c).map(t => t.c) : song.chords;
const same = (a, b) => a === b || (!!a && !!b && name(a) === name(b));
const vacia = () => !live && !!song.lines && !seq().length && !song.docs?.length; // solo hay ficha: falta la cifra
function hero() { // lo que se ve fuera del lector: el micrófono, o la ficha a la que le falta la cifra
  const c = live?.c, n = c ? plain(simp(c)) : '–', m = n.match(/^((?:Do|Re|Mi|Fa|Sol|La|Si|[A-G])[#b]?)(.*)$/) || [0, n, ''];
  $('title').textContent = live ? 'Escuchando' : song.title; $('autor').textContent = live ? '' : song.info?.artista || ''; $('ficha').hidden = !!live || song.id === 'demo'; $('vivo').hidden = $('hero').hidden = !live; $('falta').hidden = !vacia(); $('f-abre').href = song.info?.enlace || 'https://www.cifraclub.com.br/?q='+encodeURIComponent([song.title, song.info?.artista].filter(Boolean).join(' ')); if (!live) return;
  $('now').innerHTML = esc(m[1])+(m[2] ? `<small>${esc(m[2])}</small>` : ''); $('now').className = m[1].length+m[2].length*.55 > 3.3 ? 'long' : ''; $('next').className = 'hist'; $('next').innerHTML = live.hist.map(x => esc(plain(x))).join('  ');
  for (const e of [$('now'), $('next')]) { e.style.fontSize = ''; const k = e.clientWidth/e.scrollWidth; if (k < 1) e.style.fontSize = Math.floor(parseFloat(getComputedStyle(e).fontSize)*k)-1+'px'; }
  const [s, cap] = shape(c); $('shape').hidden = !s; $('shape').innerHTML = s + (cap ? `<p>${esc(cap)}</p>` : '');
}
function compases() { // cuadrícula de una canción con audio
  const L = seq(), n = song.bpb, first = song.shift % n; let h = ''; for (let a = first ? first-n : 0; a < L.length; a += n) { h += '<div>'; if (a < 0) h += `<span style="flex:${-a} 1 0"></span>`;
    for (let i = Math.max(0, a); i < Math.min(L.length, a+n);) { let j = i+1; while (j < Math.min(L.length, a+n) && same(L[j], L[i])) j++; const m = name(L[i]);
      h += `<button data-i="${i}" data-e="${j}" class="${L[i] ? '' : 'z'}${(j-i)/n < .4 || m.length > 5 && (j-i)/n < .8 ? ' s' : ''}" style="flex-grow:${j-i};--h:${hue(L[i])}">${esc(m)}</button>`; i = j; } if (a+n > L.length) h += `<span style="flex:${a+n-L.length} 1 0"></span>`; h += '</div>'; }
  return `<div class="bars">${h}</div>`;
}
const texto = () => song.lines.map(l => { let d = 0; return l.map(t => { if (t.c) { const n = name(t.c); d += n.length-t.n; return n; } // los espacios absorben que un nombre sea más largo que otro
  let s = t.t; if (esCh(l)) { const sp = s.match(/^ */)[0].length; if (d > 0) { const k = Math.min(d, Math.max(0, sp-1)); s = s.slice(k); d -= k; } else if (d < 0 && sp) { s = ' '.repeat(-d)+s; d = 0; } } return s; }).join(''); }).join('\n');
const lector = f => typeof Lector === 'object' && Lector[f]();
function draw() {
  const L = seq(); if (cur >= L.length) cur = 0; for (const i of ['view','nota','simple']) $(i).value = opt[i]; $('bpb').value = song.bpb; $('f-shift').hidden = $('loop').hidden = !!song.lines;
  usados(); hero(); lector('pinta'); list();
}
function usados() { // los acordes de la canción, con su dibujo
  const L = seq(), uniq = new Map(); L.forEach((c, i) => c && !uniq.has(name(c)) && uniq.set(name(c), i)); $('used').className = opt.view === 'n' ? 'nn' : opt.view === 'p' ? 'pp' : '';
  $('used').innerHTML = [...uniq].map(([n, i]) => `<button data-i="${i}">${esc(n)}${shape(L[i])[0]}</button>`).join(''); $('used-n').hidden = opt.view !== 'g' || !uniq.size;
}
const save = () => { if (song.id === 'demo') return; const a = ls.get('songs', []).filter(s => s.id !== song.id); song.mod = Date.now(); a.unshift(song); for (const s of a.splice(1000)) idb('readwrite', t => t.delete(s.id)).catch(() => {}); if (!ls.set('songs', a)) say('No queda espacio en este navegador: esta canción no se ha guardado. Borra alguna.'); };
const listas = () => ls.get('listas', []).filter(l => l && typeof l.id === 'string' && Array.isArray(l.ids)), guardaL = L => ls.set('listas', L);
let cola = null; const enLista = l => { const m = new Map(ls.get('songs', []).map(s => [s.id, s])); return l.ids.map(i => m.get(i)).filter(Boolean); };
const list = () => window.Biblioteca?.pinta();
/* ---------- Dos vistas: tus canciones y la canción abierta ---------- */
const vista = () => $('v-cancion').hidden ? 'lista' : 'cancion';
function ver(cancion, historia = true) { // la canción añade un paso, para volver con el botón Atrás del móvil
  if (cancion && historia && vista() === 'lista' && !history.state?.cancion && location.hash === '#canciones') history.pushState({ cancion:1 }, '');
  if (!cancion) lector('close'); $('v-lista').hidden = cancion; $('v-cancion').hidden = !cancion; if (!cancion) { pide++; mic?.stop(true); stop(); typeof Instrumentos === 'object' && Instrumentos.cierra(); typeof Tutorial === 'object' && Tutorial.cierra(); list(); } else hero(); scrollTo(0, 0);
}
const vuelve = () => { if (vista() === 'cancion' && !live && !vacia()) lector('open'); }; // la canción se ve siempre en el lector
const enCasa = () => !$('s-canciones').hidden && location.hash === '#canciones';
addEventListener('popstate', () => { if (enCasa()) { const c = !!history.state?.cancion; Lector.close(); Panel.cierra(); ver(c, false); vuelve(); } });
$('volver').onclick = () => history.state?.cancion ? history.back() : ver(false);
document.querySelector('#nav a[href="#canciones"]').addEventListener('click', e => { if (enCasa() && vista() === 'cancion') { e.preventDefault(); $('volver').click(); } });
const say = Aviso, estado = t => { $('est').textContent = t; };

/* ---------- Reproducción ---------- */
const au = $('au');
const ctx = Sonido.ctx;
const voz = c => guitar(mod(c.r+song.tr-song.capo), Q[c.q] ? c.q : '').f.map((f, i) => f < 0 ? -1 : [40,45,50,55,59,64][i]+song.capo+f).filter(m => m > 0);
function strum(c) { // suena lo que se ve: el piano dibujado, el ukelele o la guitarra
  if (!(c = simp(c))) return; const r = mod(c.r+song.tr), q = Q[c.q] ? c.q : '';
  if (opt.view === 'p') Sonido.play([[0, Q[q][0].map(i => 60+r+i), 2]], 'piano'); else Sonido.play([[0, opt.view === 'u' ? uke(r, q).f.flatMap((f, i) => f < 0 ? [] : [[67,60,64,69][i]+f]) : voz(c), 2]], 'guitarra');
}
let orig = null; const alAbrir = [];
function pon(b) { const t = au.currentTime, on = !au.paused, r = au.playbackRate; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b || orig); au.src = url; au.onloadedmetadata = () => { au.onloadedmetadata = null; au.currentTime = t; au.playbackRate = r; if (on) au.play().catch(() => {}); }; } // cambia el sonido sin perder el sitio
function setAudio(blob) { au.pause(); orig = blob; au.onloadedmetadata = null; if (url) URL.revokeObjectURL(url); url = blob ? URL.createObjectURL(blob) : null; if (url) au.src = url; else au.removeAttribute('src'); au.playbackRate = +$('rate').value; }
const fmt = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function stop() { au.pause(); setLoop(null); }
function setLoop(v) { loop = v; $('loop').setAttribute('aria-pressed', !!v); }
let raf;
function tick() {
  raf = 0; if (!song.lines && url) { let p = au.currentTime; if (loop && (p >= loop[1] || p < loop[0]-.3)) au.currentTime = p = loop[0]; cur = Math.max(0, song.beats.findLastIndex(b => b <= p+.03));
    if (document.activeElement !== $('seek') || !au.paused) $('seek').value = 1000*p/(song.dur || 1); $('time').textContent = fmt(p)+' / '+fmt(song.dur); }
  if (!au.paused) go();
}
const go = () => { raf ||= requestAnimationFrame(tick); };
au.onplay = () => { Sonido.musica(true); go(); }; au.onpause = () => Sonido.musica(false); au.onseeked = go;
async function toggle() {
  if (!url) return say('Esta canción está guardada sin su audio. Vuelve a elegir el archivo para poder tocarla.');
  if (au.paused) { try { await au.play(); } catch { say('Este navegador no ha podido reproducir el audio.'); } } else au.pause();
}
$('seek').oninput = e => { if (url) { setLoop(null); au.currentTime = e.target.value/1000*song.dur; } };
$('rate').onchange = () => { au.playbackRate = +$('rate').value; };
$('loop').onclick = () => { if (loop) return setLoop(null); const n = song.bpb, a = Math.max(0, cur - mod(cur-song.shift, n)), z = a+4*n; setLoop([song.beats[a], song.beats[z] ?? song.dur-.05]); say('Repitiendo 4 compases desde aquí.'); };
function jump(i, sound) { cur = i; if (url && !song.lines) { setLoop(null); au.currentTime = song.beats[i]+.01; } if (sound && au.paused) strum(seq()[i]); }
$('used').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const c = seq()[+b.dataset.i]; opt.view === 'g' ? Mastil.formas(c, true) : strum(c); };

/* ---------- Opciones y correcciones ---------- */
for (const i of ['view','nota','simple']) $(i).onchange = e => { opt[i] = e.target.value; ls.set('opt', opt); fillEdit(); draw(); };
$('bpb').onchange = e => { song.bpb = +e.target.value; song.shift %= song.bpb; delete song.ritmo; save(); draw(); Ritmo.pinta(); };
$('shift').onclick = () => { song.shift = (song.shift+1)%song.bpb; save(); draw(); };
function facil() { let best; const L = [...new Map(seq().filter(Boolean).map(c => [name(c), simp(c)])).values()]; for (let k = 0; k < 8; k++) { const v = L.filter(c => !guitar(mod(c.r+song.tr-k), Q[c.q] ? c.q : '').open).length + k*.05; if (!best || v < best.v) best = { v, k }; } song.capo = best.k; save(); draw(); say(best.k ? `Con la cejilla en el traste ${best.k} te salen las posturas más fáciles.` : 'Sin cejilla ya es como más fácil sale.'); }
const dosN = i => tabla(false)[i]+(tabla(true)[i] !== tabla(false)[i] ? ' / '+tabla(true)[i] : ''); // Fa# / Solb
function fillEdit() { const v = $('er').value; $('er').innerHTML = ES.map((_, i) => `<option value="${i}">${esc(dosN(i))}</option>`).join(''); $('er').value = v || 0; }
$('eq').innerHTML = Object.keys(QN).map(q => `<option value="${q}">${QN[q]}</option>`).join('');
function corrige(i) { if (i != null) cur = i; const c = seq()[cur]; fillEdit(); if (c) { $('er').value = mod(c.r+song.tr); $('eq').value = Q[c.q] ? c.q : ''; } $('t-corrige').textContent = c ? `Cambiar ${name(c)} por` : 'Poner un acorde aquí'; Panel.abre('p-corrige'); }
function change(all) { const L = seq(), old = L[cur], nu = { r: mod(+$('er').value-song.tr), q: $('eq').value }; let a = cur, z = cur;
  const hit = i => all ? same(L[i], old) : i >= a && i <= z; if (!all && !song.lines) { while (a > 0 && same(L[a-1], old)) a--; while (z < L.length-1 && same(L[z+1], old)) z++; }
  const idx = L.map((_, i) => hit(i)); if (song.lines) { let i = 0; for (const l of song.lines) for (const t of l) if (t.c && idx[i++]) t.c = { ...nu }; } else song.chords = L.map((c, i) => idx[i] ? { ...nu } : c);
  save(); Panel.cierra(); draw(); say('Acorde cambiado.'); }
$('e1').onclick = () => change(false); $('eall').onclick = () => change(true);
$('copy').onclick = async () => { let t; Panel.cierra(); if (song.lines) t = texto(); else { const n = song.bpb, L = seq(), o = []; for (let a = song.shift%n ? song.shift%n-n : 0; a < L.length; a += n) { const s = []; for (let i = Math.max(0,a); i < Math.min(L.length,a+n); i++) if (i === Math.max(0,a) || !same(L[i], L[i-1])) s.push(name(L[i])); o.push(s.join(' ')); } t = o.map((x, i) => '| '+x+((i+1)%4 ? ' ' : ' |\n')).join(''); }
  try { await navigator.clipboard.writeText(song.title+'\n\n'+t); say('Acordes copiados.'); } catch { say('El navegador no ha dejado copiar.'); } };

/* ---------- Canciones ---------- */
function open(s, blob, muestra = true) { stop(); song = Object.assign({ tr:0, capo:0, bpb:4, shift:0 }, s); cur = 0; setAudio(blob); $('seek').value = 0; $('time').textContent = song.lines ? '' : '0:00 / '+fmt(song.dur); fillEdit(); draw(); if (muestra) ver(true); alAbrir.forEach(f => f(song)); if (vista() === 'cancion') vacia() ? lector('close') : lector('open'); }
async function abre(id) { const s = ls.get('songs', []).find(s => s.id === id); if (!s) return; let b = null; try { b = await idb('readonly', t => t.get(id)); } catch {} open(s, b); }
/* ---------- Entrada: archivo ---------- */
function trabaja(url, msg) { return new Promise((ok, no) => { let w, any = false; try { w = new Worker(url); } catch (e) { e.nada = 1; return no(e); }
  w.onmessage = ({ data:d }) => { any = true; if ('p' in d) $('bar').querySelector('i').style.width = 20+80*d.p+'%'; else { w.terminate(); d.ok ? ok(d.ok) : no(new Error(d.err)); } }; w.onerror = e => { e.preventDefault(); w.terminate(); no(Object.assign(new Error('fallo'), { nada:!any })); }; w.postMessage(msg); }); }
async function runDSP(x, y) { // red neuronal; si no puede, el motor sencillo en otro hilo; si tampoco, en la página
  if (y && !/claude/.test(location.hostname)) try { return await trabaja('sep/acordes.js', { x, y }); } catch (e) { if (['silencio'].includes(e.message)) throw e; console.warn(e); }
  try { return await trabaja('dsp.js', x); } catch (e) { if (!e.nada) throw e; return await new Promise((ok, no) => setTimeout(() => { try { ok(analyze(x)); } catch (z) { no(z); } }, 50)); }
}
let busy = false;
async function load(blob, title) {
  if (busy) return; busy = true; Panel.cierra(); $('bar').hidden = false; scrollTo({ top:0, behavior:suave() }); $('bar').querySelector('i').style.width = '8%'; estado('Leyendo el audio…');
  try {
    let buf; try { const O = window.OfflineAudioContext || webkitOfflineAudioContext; buf = await new O(1, 1, 44100).decodeAudioData(await blob.arrayBuffer()); } catch { throw new Error('formato'); }
    if (buf.duration < 3) throw new Error('corto'); if (buf.duration > 1200) throw new Error('largo');
    estado('Quiro está escuchando…'); $('bar').querySelector('i').style.width = '20%';
    const n = Math.ceil(buf.duration*SR); let x, y = null; try { const o = new OfflineAudioContext(1, n*2, SR*2), s = o.createBufferSource(); s.buffer = buf; s.connect(o.destination); s.start(); y = (await o.startRendering()).getChannelData(0).slice(); } catch {}
    try { const o = new OfflineAudioContext(1, n, SR), s = o.createBufferSource(); s.buffer = buf; s.connect(o.destination); s.start(); x = (await o.startRendering()).getChannelData(0).slice(); }
    catch { const a = buf.getChannelData(0), b = buf.numberOfChannels > 1 ? buf.getChannelData(1) : a, k = buf.sampleRate/SR; x = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.floor(i*k); j < (i+1)*k && j < a.length; j++) { s += a[j]+b[j]; c++; } x[i] = c ? s/c/2 : 0; } }
    const { simple, ...r } = await runDSP(x, y), s = { id: String(Date.now()), title, ...r };
    s.beats = s.beats.map(b => +b.toFixed(3)); open(s, blob); save(); list(); idb('readwrite', t => t.put(blob, song.id)).catch(() => {});
    say(simple ? 'Lista, con el detector sencillo: sin conexión no he podido bajar el bueno. Vuelve a elegir el archivo para mejorarla.' : 'Lista. Toca un compás para ir a ese punto.');
  } catch (e) { console.warn(e); say({ formato:'No he podido leer ese archivo. Prueba con MP3, WAV o M4A sin protección.', corto:'Es demasiado corto: necesito al menos 3 segundos.', largo:'Es demasiado largo: el máximo son 20 minutos.', silencio:'Ese audio está en silencio.' }[e.message] || 'Algo ha fallado al analizarla. Prueba con otro archivo.'); }
  $('bar').hidden = true; busy = false;
}
const take = f => f && load(f, f.name.replace(/\.[^.]+$/, ''));
$('file').onchange = e => { take(e.target.files[0]); e.target.value = ''; };
addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); $('drag').hidden = false; } }); addEventListener('dragleave', e => { if (!e.relatedTarget) $('drag').hidden = true; });
addEventListener('drop', e => { if (e.dataTransfer.files.length) { e.preventDefault(); take(e.dataTransfer.files[0]); } $('drag').hidden = true; });

/* ---------- Entrada: micrófono ---------- */
let mic, pide = 0;
$('mic').onclick = async () => {
  if (mic || busy) return; Panel.cierra(); stop(); Sonido.stop(); let st, m; const a = ctx();
  const my = ++pide; try { m = await Sonido.mic(); st = m.st; if (my !== pide) return m.close(); }
  catch (e) { return say(Sonido.micError(e)+' También puedes grabar un audio y elegirlo en «Audio o vídeo».'); }
  const src = a.createMediaStreamSource(st), an = a.createAnalyser(), D = Math.round(a.sampleRate/SR), raw = new Float32Array(an.fftSize = 16384), x = new Float32Array(N), sm = new Float64Array(24), votes = [], t0 = Date.now(); src.connect(an);
  let rec, parts = []; try { rec = new MediaRecorder(st); rec.ondataavailable = e => parts.push(e.data); rec.start(1000); } catch {}
  lector('close'); live = { c:null, hist:[] };
  const id = setInterval(() => { an.getFloatTimeDomainData(raw); let e = 0; const off = raw.length-N*D; for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < D; j++) s += raw[off+i*D+j] || 0; x[i] = s/D; e += x[i]**2; }
    $('micinfo').textContent = 'Escuchando, '+fmt((Date.now()-t0)/1000); if (Math.sqrt(e/N) < .0015) return;
    const c = liveChroma(x, a.sampleRate/D), n = Math.hypot(...c) || 1; for (let i = 0; i < 24; i++) sm[i] = sm[i]*.72 + c[i]/n*.28;
    const b = bestChord(sm), k = b.r+'|'+b.q; votes.push(k); if (votes.length > 4) votes.shift(); if (b.v < .72 || votes.filter(v => v === k).length < 3) return;
    if (!live.c || live.c.r !== b.r || live.c.q !== b.q) { live.c = { r:b.r, q:b.q }; live.hist = [...live.hist, live.c].slice(-6); hero(); } }, 110);
  const tr = song.tr, cp = song.capo; song.tr = song.capo = 0; // en directo, sin transportar
  mic = { stop(tira) { clearInterval(id); mic = null; live = null; song.tr = tr; song.capo = cp; src.disconnect(); if (!tira) ver(false); hero();
    const end = () => { m.close(); if (parts.length && !tira) load(new Blob(parts, { type: rec.mimeType }), 'Grabación del '+new Date().toLocaleString('es-ES', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' })); };
    if (rec && rec.state !== 'inactive') { rec.onstop = end; rec.stop(); } else end(); } };
  $('micinfo').textContent = 'Pon la canción cerca. Al parar, tendrás todos los compases.'; say(''); ver(true); hero();
};
$('micpara').onclick = () => mic?.stop();

/* ---------- Entrada: texto ---------- */
const PC={do:0,re:2,mi:4,fa:5,sol:7,la:9,si:11,c:0,d:2,e:4,f:5,g:7,a:9,b:11},R='Do|Re|Mi|Fa|Sol|La|Si|DO|RE|MI|FA|SOL|LA|SI|[A-G]';
const CH=new RegExp(`^(${R})([#b♯♭]?)((?:maj|min|dim|aug|sus|add|m|M|\\+|-|°|º|ø|Δ|\\d|[#b♯♭](?=\\d)|\\/(?=\\d)|\\([^)\\s]*\\))*)(?:\\/(${R})([#b♯♭]?))?$`);
const acc2=s=>s==='#'||s==='♯'?1:s?-1:0;
function calidad(l){
 let s=l.replace(/♭/g,'b').replace(/♯/g,'#').replace(/[()\/]/g,' ').replace(/(\d)-(?=\s|$|\d)/g,' b$1 ').replace(/^(\s*m?)(5|9)\+/,'$1 #$2 ').replace(/\s+/g,' ').trim();
 const min=/^(m(?!aj)|min|-)/.test(s);s=s.replace(/^(min|m(?!aj)|-)/,'').trim();
 const maj=/^(7M|M7|maj|Δ|M(?=\d)|7\+)/.test(s)||/maj7|7M/.test(s);s=s.replace(/7M|M7|maj7?|Δ7?|7\+|^M/g,' ').trim();
 if(/^(ø)/.test(s))return'm7b5';if(/^(dim|°|º)/.test(s))return/7/.test(s)?'dim7':'dim';
 const has=x=>new RegExp(`(^|[^\\d#b])${x}(?!\\d)`).test(s),b=x=>s.includes(x);
 const sev=!maj&&(has('7')||has('9')&&!/add/.test(s)&&!has('6')||has('11')&&!/add/.test(s)||has('13'));
 if(min){if(b('b5')&&(sev||maj))return'm7b5';if(maj)return'mmaj7';if(has('11')&&sev)return'm11';if(has('9')&&sev)return'm9';if(sev)return'm7';if(b('b5'))return'dim';return has('6')?'m6':'m';}
 if(/aug|^\+/.test(s)||b('#5'))return sev?'aug7':'aug';
 if(maj)return has('9')?'maj9':'maj7';
 if(/sus2|^2$/.test(s))return'sus2';if(/sus|^4$/.test(s)||has('4'))return sev?'7sus4':'sus4';
 if(b('b9'))return'7b9';if(b('#9'))return'7#9';if(has('13'))return'13';if(has('6'))return has('9')?'69':'6';if(has('11')&&sev)return'11';
 if(/add ?(9|2)/.test(s))return'add9';if(sev)return has('9')?'9':'7';return s==='5'?'5':'';
}
function parse(s){const m=s.match(CH);if(!m)return null;const l=m[3].replace(/^min|^-/,'m');return{r:mod(PC[m[1].toLowerCase()]+acc2(m[2])),q:calidad(m[3]),l,...(m[4]&&{b:mod(PC[m[4].toLowerCase()]+acc2(m[5]))})};}
const RUIDO=/^(\(?x ?\d+\)?|\(?\d+ ?x\)?|[-–.:,()%/*]+|N\.?C\.?|\((?!.*\d$)[a-záéíóúñü. ]{3,}\))$/i;       // (x2), 2x, N.C., (parar)
const pela=x=>x.replace(/^[([]|[)\]]$/g,'').replace(/[,;*]+$/,'').replace(/^[([]|[)\]]$/g,'');
const toma=x=>parse(x)||parse(pela(x));
const TAB=/^\s*[A-Ga-g][#b]?\s*[|:]?.*-{3,}/, BARE=/^(do|re|mi|fa|sol|la|si)$/i, LAT=/^(Do|Re|Mi|Fa|Sol|La|Si)/i;
const CAB=/^[ \t]*(\[[^\]\n]{3,}\]|\(?(?:intro|introducci[oó]n|solo|final|outro|puente|bridge|estrofa|verso|verse|estribillo|coro|chorus|refr[aã]o|pre-?coro|riff|parte)(?: ?\w{1,2})?\)?\s*:)[ \t]+(\S.*)$/gim;
function parseSheet(txt){let n=0,nb=0;const add=(o,s)=>{const c=toma(s);if(c){n++;const x=pela(s).match(CH)?.[2];if(x)nb+=/[b♭]/.test(x)?1:-1;o.push({c,n:s.length});}return!!c;};
 const W=l=>l.replace(/\(([^()\d]*)\)/g,(a,i)=>parse(i.trim())||i.trim().split(/\s+/).every(toma)?a:'('+i.replace(/\s+/g,'_').replace(/[^\wáéíóúñü]/gi,'')+')').split(/[\s|]+/).filter(Boolean),
 real=l=>W(l).filter(x=>!RUIDO.test(x.replace(/_/g,' '))),esAc=l=>{if(TAB.test(l))return false;const r=real(l);return r.length>0&&r.every(toma);};
 const L=txt.replace(/\r/g,'').replace(CAB,(a,s,r)=>esAc(r)?s+'\n'+r:a).replace(/\t/g,'    ').split('\n');
 // ¿En qué notación está la hoja? Las líneas de nombres latinos sin sufijo no votan
 let en=0,la=0;for(const l of L)if(esAc(l)){const r=real(l).map(pela);if(r.every(x=>BARE.test(x)))continue;r.forEach(x=>LAT.test(x)?la++:en++);}
 let prev=false;const out=L.map(l=>{const o=[];let ac=esAc(l);
  if(ac){const r=real(l).map(pela);if(r.every(x=>BARE.test(x))&&(en>la||prev&&r.length>1&&new Set(r.map(x=>x.toLowerCase())).size===1))ac=false;}prev=ac;
  if(ac){l.split(/([\s|]+)/).forEach(p=>{if(p&&!add(o,p))o.push({t:p});});o.ch=1;return o;}
  l.split(/(\[[^\]\s]+\])/).forEach(p=>{if(!p)return;if(!(p[0]==='['&&add(o,p.slice(1,-1))))o.push({t:p});});return o;});
 return{lines:out.map(l=>l.ch?[{t:''},...l]:l),n,b:nb};}
const cuenta = t => parseSheet(t).n;
// Primer verso, para nombrar una canción de la que no se sabe el título
const verso = lines => lines.filter(l => !l.some(t => t.c)).map(l => l.map(t => t.t).join('').trim()).find(x => x.split(/\s+/).length > 1 && !/^[\[(]|:|\|/.test(x))?.slice(0, 48);
function cifra(f, en) { // guarda una cifra ya leída; en: canción que solo tenía la ficha
  const { lines, n, b } = parseSheet(f.texto); if (!n) return null; lines.forEach(l => { if (l[0]?.t === '') l.shift(); });
  const h = new Float64Array(12); lines.flat().forEach(t => t.c && Q[t.c.q][0].forEach((i, k) => h[mod(t.c.r+i)] += k ? 1 : 1.6)); const k = findKey([...h]), tk = f.tono && !/capo/i.test(f.texto) && parse(f.tono);
  open({ ...en, id:en?.id || String(Date.now()), title:f.title || en?.title || verso(lines) || 'Canción sin título', lines, ...(b && { esc:b > 0 ? 'b' : '#' }), key:tk ? { r:tk.r, minor:/^m(?!aj)/.test(tk.q) } : { r:k.r, minor:k.minor }, info:{ ...en?.info, ...(f.artista && { artista:f.artista }), ...(f.album && { album:f.album }), ...(f.anio && { anio:f.anio }), ...(f.enlace && { enlace:f.enlace }) } });
  save(); list(); return song;
}
function guardaEn(s) { if (song === s) return save(); const a = ls.get('songs', []), i = a.findIndex(x => x.id === s.id); if (i >= 0) { a[i] = { ...s, mod:Date.now() }; ls.set('songs', a); } } // aunque ya se haya abierto otra
const nomTono = (s, tr = s.tr || 0) => tabla(bemoles(s, tr))[mod(s.key.r+tr)];
const tono = s => { if (!s.key) return null; const n = nomTono(s); return { n:n+(s.key.minor ? 'm' : ''), h:hue({ r:mod(s.key.r+(s.tr || 0)) }) }; };

/* ---------- Entrada: notas ---------- */
const picked = new Set();
function keys(focus) { const r = identify([...picked]); $('keys').innerHTML = [0,12].map(f => pianoSVG(picked, r[0]?.r ?? -1, 'Octava '+(f/12+1), true, f, 12)).join(''); $('found').textContent = r.length ? 'Es '+r.slice(0,3).map(plain).join(', o también ') : picked.size > 2 ? 'No es un acorde habitual' : ''; if (focus != null) $('keys').querySelector(`[data-k="${focus}"]`)?.focus(); }
const press = e => { const k = e.target.dataset.k; if (k == null) return; picked.has(+k) ? picked.delete(+k) : picked.add(+k); keys(e.type === 'keydown' ? k : null); };
$('keys').onclick = press; $('keys').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(e); } };
$('clearnotes').onclick = () => { picked.clear(); keys(); };

for (const b of document.querySelectorAll('[data-panel=p-notas]')) b.addEventListener('click', () => { stop(); keys(); });

/* ---------- Canción de ejemplo, tocada por la propia página ---------- */
const four = (r, q = '') => Array.from({ length:4 }, () => ({ r, q })), demo = [...four(7), ...four(2), ...four(4,'m'), ...four(0), ...four(7), ...four(2), ...four(0,'maj7'), ...four(2,'7'), ...four(4,'m'), ...four(0), ...four(7), ...four(2), ...four(9,'m7'), ...four(2,'7'), ...four(7), ...four(7)];
function wav(x) { const b = new DataView(new ArrayBuffer(44+x.length*2)), w = (o, s) => [...s].forEach((c, i) => b.setUint8(o+i, c.charCodeAt())); let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); w(0,'RIFF'); b.setUint32(4, 36+x.length*2, true); w(8,'WAVEfmt '); b.setUint32(16,16,true); b.setUint16(20,1,true); b.setUint16(22,1,true); b.setUint32(24,SR,true); b.setUint32(28,SR*2,true); b.setUint16(32,2,true); b.setUint16(34,16,true); w(36,'data'); b.setUint32(40,x.length*2,true); x.forEach((v, i) => b.setInt16(44+i*2, v/m*28000, true)); return new Blob([b], { type:'audio/wav' }); }
open({ id:'demo', title:'Canción de ejemplo', chords:demo, beats:demo.map((_, i) => +(i*60/92).toFixed(3)), bpm:92, dur:demo.length*60/92+1.5, key:{ r:7, minor:false } }, null, false);
const ejemplo = { ...song }; $('ejemplo').onclick = () => { open(ejemplo); setAudio(wav(synth(demo, 92))); };
setTimeout(() => { if (song.id === 'demo') setAudio(wav(synth(demo, 92))); }, 100);
window.Canciones = { open, ver, vista, cifra, cuenta, tono, guardaEn, enLista, guardaL, cola(id) { cola = id; }, carga:take, alAbrir, idb, pon, parse, original: () => orig, listas, siguiente() { const l = listas().find(x => x.id === cola), v = l ? enLista(l) : [], i = v.findIndex(s => s.id === song.id); return i < 0 ? null : v[i+1] || null; }, abre, song: () => song, lista: list, opt, name: c => name(c), shape, strum, save, draw, acorde: () => suena(seq()[cur]), enMano, ponForma, acordes: () => [...new Map(seq().map(suena).filter(Boolean).map(a => [a.n, a])).values()], fret: fretSVG, guitar, piano: pianoSVG, hasAudio: () => !!url, playing: () => !au.paused, time: () => au.currentTime, toggle, vuelve, compases, corrige, facil, jump, cur: () => cur, seq, voces() { const v = [...new Map(seq().filter(Boolean).map(c => [name(c), voz(c)])).values()].slice(0, 4); return v.length ? v : [voz({ r:7-song.tr, q:'' })]; }, seek(t) { if (url) { setLoop(null); au.currentTime = t; } },
  nomTono, raiz, bemoles:() => bemoles(song, song.tr), escribe(b, tr = song.tr) { song.bem = { ...song.bem, [mayorDe(song, tr)]:b }; save(); draw(); }, tabla, key: () => nomTono(song)+(song.key.minor ? ' menor' : ' mayor'), shift(k, d) { const v = song[k]+d; song[k] = k === 'tr' ? (v > 11 || v < -11 ? 0 : v) : Math.max(0, Math.min(9, v)); save(); }, stop() { pide++; mic?.stop(true); stop(); } };
$('practice').onclick = () => { Panel.cierra(); if (!song.key || !seq().filter(Boolean).length) return say('Esta canción no tiene acordes para practicar.'); Oido.cancion({ title: song.title, key: { r: mod(song.key.r+song.tr), minor: song.key.minor }, chords: seq().filter(Boolean).map(c => ({ r: mod(c.r+song.tr), q: Q[c.q] ? SIMPLE[c.q] ?? c.q : '' })) }); };
}
