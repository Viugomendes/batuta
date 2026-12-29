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
const flats = () => { const k = song?.key; if (!k) return false; return [5,10,3,8,1].includes(mod(k.r + song.tr + (k.minor ? 3 : 0))); };
const SIMPLE = {'7':'',maj7:'',m7:'m',sus4:'',sus2:'','6':'',m6:'m',add9:'','9':'',m7b5:'dim',dim7:'dim','5':'','7sus4':'',m9:'m',maj9:'','69':'',mmaj7:'m','7b9':'','7#9':'',aug7:'aug','13':'',m11:'m','11':''};
const simp = c => c && opt.simple === '1' ? { r:c.r, q: SIMPLE[c.q] ?? c.q } : c;
const note = p => (opt.nota === 'en' ? (flats() ? ENb : EN) : (flats() ? ESb : ES))[mod(p)];
function name(c, tr = song.tr) {
  if (!c) return '–'; c = simp(c); let s = c.l ?? c.q;
  if (opt.nota === 'num' && song.key) { const k = mod(c.r - song.key.r); let n = ROM[k]; if (/^(m(?!aj)|dim)/.test(c.q)) { n = n.toLowerCase(); s = s.replace(/^m(?!aj)/, ''); } return n + s; }
  return note(c.r+tr) + s + (c.b != null ? '/' + note(c.b+tr) : '');
}
const suena = c => (c = simp(c)) ? { r:mod(c.r+song.tr), q:Q[c.q] ? c.q : '', n:name(c) } : null; // acorde tal como se oye, para los instrumentos
const plain = c => { const n = opt.nota === 'en' ? EN : ES; return n[c.r]+c.q+(c.b != null ? '/'+n[c.b] : ''); }; // sin depender de la canción abierta
const esCh = l => l.some(t => t.c) && l.every(t => t.c || /^[\s|]*$/.test(t.t));
const hue = c => c ? mod(c.r*7)*30 + 8 : 0;

/* ---------- Posturas ---------- */
const OPEN = { '0':'x32010','2':'xx0232','4':'022100','7':'320003','9':'x02220','9m':'x02210','2m':'xx0231','4m':'022000','07':'x32310','27':'xx0212','47':'020100','77':'320001','97':'x02020','117':'x21202','0maj7':'x32000','2maj7':'xx0222','5maj7':'xx3210','7maj7':'320002','9maj7':'x02120','9m7':'x02010','2m7':'xx0211','4m7':'020000','2sus4':'xx0233','4sus4':'022200','9sus4':'x02230','7sus4':'330013','2sus2':'xx0230','9sus2':'x02200','0add9':'x32030','96':'x02222','26':'xx0202','46':'022120','06':'x32210' };
const EF = {'':'022100',m:'022000','7':'020100',maj7:'0x110x',m7:'020000',sus4:'022200'}, AF = {'':'x02220',m:'x02210','7':'x02020',maj7:'x02120',m7:'x02010',sus4:'x02230',sus2:'x02200',dim:'x0121x',aug:'x03221',m7b5:'x0101x',dim7:'x01212','6':'x02222',m6:'x02212','5':'x022xx'};
const FALL = {add9:'','9':'7'};
function guitar(r, q) {
  const v = POSTURAS[r+q]; if (v) { const f = [...v].map(x => x === 'x' ? -1 : parseInt(x, 16)); return { f, open:f.includes(0) && Math.max(...f) < 5 }; }
  const o = OPEN[r+q]; if (o) return { f:[...o].map(x => x === 'x' ? -1 : +x), open:true };
  if (!AF[q]) return guitar(r, FALL[q] ?? '');
  const e = EF[q] ? mod(r-4) || 12 : 99, a = mod(r-9) || 12, [p, s] = e <= a ? [e, EF[q]] : [a, AF[q]];
  return { f:[...s].map(x => x === 'x' ? -1 : +x+p), barre:p };
}
const uk = {};
function uke(r, q) { // busca la postura más cómoda
  if (uk[r+q]) return uk[r+q]; const T = [7,0,4,9]; let need = Q[q][0].map(i => mod(r+i)); for (const x of [r, mod(r+7)]) if (need.length > 4) need = need.filter(p => p !== x); let best = null;
  for (let base = 0; base < 9; base++) { const opts = T.map(t => { const l = []; for (const f of new Set([0, base, base+1, base+2, base+3])) if (need.includes(mod(t+f))) l.push(f); if (q === '5') l.push(-1); return l; });
    for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) for (const d of opts[3]) { const f = [a,b,c,d], pcs = new Set(f.flatMap((x,i) => x < 0 ? [] : [mod(T[i]+x)])); if (pcs.size < need.length) continue;
      const on = f.filter(x => x > 0), span = on.length ? Math.max(...on)-Math.min(...on) : 0, v = f.reduce((s, x) => s+(x < 0 ? 5 : x), 0) + on.length*.6 + (span > 2 ? 4 : 0) + Math.max(...f)*.6; if (!best || v < best.v) best = { f, v }; } }
  return uk[r+q] = best || uke(r, /^m(?!aj)/.test(q) ? 'm' : '');
}
function fretSVG({ f }, label) {
  const n = f.length, W = 120, x0 = 24, gx = 84/(n-1), on = f.filter(x => x > 0), top = Math.max(0,...on) <= 4 ? 1 : Math.min(...on), y0 = 22, gy = 21; let s = '';
  for (let i = 0; i < n; i++) s += `<path d="M${x0+i*gx} ${y0}V${y0+gy*4}" stroke="currentColor" stroke-width="1.3"/>`;
  for (let i = 0; i <= 4; i++) s += `<path d="M${x0} ${y0+i*gy}H${x0+84}" stroke="currentColor" stroke-width="${i === 0 && top === 1 ? 5 : 1.3}"/>`;
  if (top > 1) s += `<text x="${x0-9}" y="${y0+15}" font-size="14" font-weight="800" text-anchor="end" fill="currentColor">${top}</text>`;
  const bar = Math.min(...on), k = f.indexOf(bar), e = f.lastIndexOf(bar), full = f.slice(k).every(x => x !== 0) && e-k >= n-3 && on.length > 3;
  if (full) s += `<rect x="${x0+k*gx-6}" y="${y0+(bar-top+.5)*gy-6}" width="${(e-k)*gx+12}" height="12" rx="6" fill="var(--pt,#7440BD)"/>`;
  f.forEach((v, i) => { const x = x0+i*gx; if (v < 0) s += `<path d="M${x-4} 7l8 8m0-8l-8 8" stroke="currentColor" stroke-width="1.8"/>`; else if (v === 0) s += `<circle cx="${x}" cy="11" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/>`; else s += `<circle cx="${x}" cy="${y0+(v-top+.5)*gy}" r="7.5" fill="var(--pt,#7440BD)"/>`; });
  return `<svg viewBox="0 0 ${W} 112" role="img" aria-label="${esc(label)}">${s}</svg>`;
}
const WH = [0,2,4,5,7,9,11];
function pianoSVG(lit, root, label, click, from = 0, n = 24) {
  let w = '', b = '', i = 0; for (let m = from; m < from+n; m++) { const on = lit.has(m), fill = on ? (m%12 === root ? '#7440BD' : '#CDAEFF') : null, d = click ? ` data-k="${m}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${ES[m%12]}" style="cursor:pointer"` : '';
    if (WH.includes(m%12)) w += `<rect${d} x="${i++*20+1}" y="1" width="20" height="88" rx="2" fill="${fill || '#fff'}" stroke="#2B1A45"/>`; else b += `<rect${d} x="${i*20-5}" y="1" width="12" height="54" rx="2" fill="${fill || '#2B1A45'}" stroke="#2B1A45"/>`; }
  return `<svg viewBox="0 0 ${n/12*140+2} 90" role="img" aria-label="${esc(label)}">${w}${b}</svg>`;
}
function shape(c) { // dibujo + nota al pie
  c = simp(c); if (!c || opt.view === 'n') return ['', '']; const r = mod(c.r+song.tr), q = Q[c.q] ? c.q : '', lab = name(c);
  if (opt.view === 'p') { const v = new Set(Q[q][0].map(i => r+i).filter(x => x < 24)); return [pianoSVG(v, r, lab), Q[q][0].map(i => note(r+i)).join(' · ')]; }
  if (opt.view === 'u') return [fretSVG(uke(r, q), lab), ''];
  const g = guitar(mod(r-song.capo), q); return [fretSVG(g, lab), song.capo ? `Postura de ${name({ ...c, b:null }, song.tr-song.capo)} con cejilla ${song.capo}` : ''];
}

/* ---------- Pintar ---------- */
const seq = () => song.lines ? song.lines.flat().filter(t => t.c).map(t => t.c) : song.chords;
const same = (a, b) => a === b || (!!a && !!b && name(a) === name(b));
function hero() {
  const L = seq(), c = live ? live.c : L[cur], j = live ? -1 : L.findIndex((x, i) => i > cur && !same(x, c)), n = live ? c ? plain(simp(c)) : '–' : name(c);
  const m = n.match(/^((?:Do|Re|Mi|Fa|Sol|La|Si|[A-G]|[♭♯]?[IViv]+)[#b]?)(.*)$/) || [0, n, '']; $('now').innerHTML = esc(m[1])+(m[2] ? `<small>${esc(m[2])}</small>` : ''); $('now').className = m[1].length+m[2].length*.55 > 3.3 ? 'long' : ''; $('title').textContent = live ? 'Escuchando' : song.title; $('autor').textContent = live ? '' : song.info?.artista || ''; $('ficha').hidden = !!live || song.id === 'demo'; $('vivo').hidden = !live; const V = $('v-cancion').classList, vacia = !live && !!song.lines && !seq().length; V.toggle('vivo', !!live); V.toggle('sincifra', vacia && !song.docs?.length); V.toggle('solodoc', vacia && !!song.docs?.length); $('falta').hidden = !(vacia && !song.docs?.length); $('f-abre').href = song.info?.enlace || 'https://www.cifraclub.com.br/?q='+encodeURIComponent([song.title, song.info?.artista].filter(Boolean).join(' '));
  $('next').className = live ? 'hist' : ''; $('next').innerHTML = live ? live.hist.map(x => esc(plain(x))).join('  ') : j > 0 ? '<small>Después</small>'+esc(name(L[j])) : '';
  for (const e of [$('now'), $('next')]) { e.style.fontSize = ''; const k = e.clientWidth/e.scrollWidth; if (k < 1) e.style.fontSize = Math.floor(parseFloat(getComputedStyle(e).fontSize)*k)-1+'px'; }
  const k = song.key; $('meta').textContent = live ? '' : [k && `Tono: ${note(k.r+song.tr)}${k.minor ? ' menor' : ' mayor'}`.replace(/^Tono: (?=undefined)/,''), song.bpm && song.bpm+' pulsos/min', Math.abs(song.tune || 0) > 15 && `afinada ${song.tune > 0 ? '+' : ''}${song.tune} centésimas`].filter(Boolean).join(', ');
  const [s, cap] = shape(c); $('shape').hidden = !s; $('shape').innerHTML = s + (cap ? `<p>${esc(cap)}</p>` : '');
}
function draw() {
  const L = seq(); if (cur >= L.length) cur = 0;
  for (const i of ['view','nota','simple']) $(i).value = opt[i]; $('bpb').value = song.bpb; $('o-tr').textContent = (song.tr > 0 ? '+' : '')+song.tr; $('o-capo').textContent = song.capo || 'No';
  $('capo').hidden = opt.view !== 'g'; $('f-bpb').hidden = $('f-shift').hidden = !!song.lines; $('loop').hidden = !!song.lines; $('seek').style.visibility = song.lines ? 'hidden' : '';
  $('osum').textContent = [$('view'), $('nota')].map(e => e.selectedOptions[0].text).join(', '); $('gt').textContent = song.lines ? 'Letra y acordes' : 'Compases';
  if (song.lines) { let i = 0; $('grid').innerHTML = `<div class="sheet">${song.lines.map(l => { let d = 0; return l.map(t => { if (t.c) { const n = name(t.c); d += n.length-t.n; return `<button data-i="${i++}" style="--h:${hue(t.c)}">${esc(n)}</button>`; }
      let s = t.t; if (esCh(l)) { const sp = s.match(/^ */)[0].length; if (d > 0) { const k = Math.min(d, Math.max(0, sp-1)); s = s.slice(k); d -= k; } else if (d < 0 && sp) { s = ' '.repeat(-d)+s; d = 0; } } return esc(s); }).join(''); }).join('\n')}</div>`; }
  else { const n = song.bpb, first = song.shift % n; let h = ''; for (let a = first ? first-n : 0; a < L.length; a += n) { h += '<div>'; if (a < 0) h += `<span style="flex:${-a} 1 0"></span>`;
      for (let i = Math.max(0, a); i < Math.min(L.length, a+n);) { let j = i+1; while (j < Math.min(L.length, a+n) && same(L[j], L[i])) j++; const m = name(L[i]);
        h += `<button data-i="${i}" data-e="${j}" class="${L[i] ? '' : 'z'}${(j-i)/n < .4 || m.length > 5 && (j-i)/n < .8 ? ' s' : ''}" style="flex-grow:${j-i};--h:${hue(L[i])}">${esc(m)}</button>`; i = j; } if (a+n > L.length) h += `<span style="flex:${a+n-L.length} 1 0"></span>`; h += '</div>'; }
    $('grid').innerHTML = `<div class="bars">${h}</div>`; }
  const uniq = new Map(); L.forEach((c, i) => c && !uniq.has(name(c)) && uniq.set(name(c), i));
  $('usedwrap').hidden = opt.view === 'n'; $('used').innerHTML = [...uniq].map(([n, i]) => `<button data-i="${i}">${esc(n)}${shape(L[i])[0]}</button>`).join('');
  hero(); mark(); list();
}
let lit;
function mark(scroll) {
  const b = [...$('grid').querySelectorAll('[data-i]')].findLast(e => +e.dataset.i <= cur); if (b === lit && b?.classList.contains('on')) return;
  lit?.classList.remove('on'); lit = b; b?.classList.add('on');
  if (scroll && b) { const r = b.getBoundingClientRect(); if (r.bottom > innerHeight-90-(document.getElementById('instr')?.offsetHeight || 0) || r.top < 0) scrollTo({ top: scrollY+r.top-innerHeight*.35, behavior:suave() }); }
}
const save = () => { if (song.id === 'demo') return; const a = ls.get('songs', []).filter(s => s.id !== song.id); song.mod = Date.now(); a.unshift(song); for (const s of a.splice(200)) idb('readwrite', t => t.delete(s.id)).catch(() => {}); if (!ls.set('songs', a)) say('No queda espacio en este navegador: esta canción no se ha guardado. Borra alguna.'); };
const listas = () => ls.get('listas', []).filter(l => l && typeof l.id === 'string' && Array.isArray(l.ids)), guardaL = L => ls.set('listas', L);
let cola = null; const enLista = l => { const m = new Map(ls.get('songs', []).map(s => [s.id, s])); return l.ids.map(i => m.get(i)).filter(Boolean); };
const list = () => window.Biblioteca?.pinta();
/* ---------- Dos vistas: tus canciones y la canción abierta ---------- */
const vista = () => $('v-cancion').hidden ? 'lista' : 'cancion';
function ver(cancion, historia = true) { // la canción añade un paso, para volver con el botón Atrás del móvil
  if (cancion && historia && vista() === 'lista' && !history.state?.cancion && location.hash === '#canciones') history.pushState({ cancion:1 }, '');
  $('v-lista').hidden = cancion; $('v-cancion').hidden = !cancion; if (!cancion) { pide++; mic?.stop(true); stop(); label(); typeof Instrumentos === 'object' && Instrumentos.cierra(); typeof Tutorial === 'object' && Tutorial.cierra(); list(); } else hero(); scrollTo(0, 0);
}
const enCasa = () => !$('s-canciones').hidden && location.hash === '#canciones';
addEventListener('popstate', () => { if (enCasa()) { Lector.close(); Panel.cierra(); ver(!!history.state?.cancion, false); } });
$('volver').onclick = () => history.state?.cancion ? history.back() : ver(false);
document.querySelector('#nav a[href="#canciones"]').addEventListener('click', e => { if (enCasa() && vista() === 'cancion') { e.preventDefault(); $('volver').click(); } });
const say = Aviso, estado = t => { $('est').textContent = t; };

/* ---------- Reproducción ---------- */
const au = $('au'); let scrolling = 0;
const ctx = Sonido.ctx;
function strum(c) { if (!c) return; const g = guitar(mod(c.r+song.tr), Q[c.q] ? c.q : ''), T = [40,45,50,55,59,64]; Sonido.play([[0, g.f.map((f, i) => f < 0 ? -1 : T[i]+f).filter(m => m > 0), 2]], 'guitarra'); }
let orig = null; const alAbrir = [];
function pon(b) { const t = au.currentTime, on = !au.paused, r = au.playbackRate; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b || orig); au.src = url; au.onloadedmetadata = () => { au.onloadedmetadata = null; au.currentTime = t; au.playbackRate = r; if (on) au.play().catch(() => {}); }; } // cambia el sonido sin perder el sitio
function setAudio(blob) { au.pause(); orig = blob; au.onloadedmetadata = null; if (url) URL.revokeObjectURL(url); url = blob ? URL.createObjectURL(blob) : null; if (url) au.src = url; else au.removeAttribute('src'); au.playbackRate = +$('rate').value; }
const fmt = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function stop() { au.pause(); scrolling = 0; setLoop(null); }
function setLoop(v) { loop = v; $('loop').setAttribute('aria-pressed', !!v); }
let last = 0, acc = 0, raf;
function tick(t) {
  raf = 0; const dt = Math.min(.1, (t-last)/1000); last = t;
  if (scrolling) { acc += dt*22*$('rate').value; if (acc >= 1) { scrollBy(0, acc|0); acc %= 1; } if (innerHeight+scrollY >= document.documentElement.scrollHeight-2) { scrolling = 0; label(); } }
  else if (!song.lines && url) { let p = au.currentTime; if (loop && (p >= loop[1] || p < loop[0]-.3)) au.currentTime = p = loop[0];
    const i = Math.max(0, song.beats.findLastIndex(b => b <= p+.03)); if (i !== cur) { const ch = !same(song.chords[i], song.chords[cur]); cur = i; mark(!au.paused); if (ch) hero(); else if (au.paused) hero(); }
    if (document.activeElement !== $('seek') || !au.paused) $('seek').value = 1000*p/(song.dur || 1); $('time').textContent = fmt(p)+' / '+fmt(song.dur); }
  if (scrolling || !au.paused) go();
}
const go = () => { raf ||= requestAnimationFrame(tick); };
const label = () => { const on = scrolling || !au.paused; $('pp').innerHTML = Ico(on ? 'pause' : 'play')+(on ? 'Pausa' : song.lines ? 'Avanzar' : 'Tocar'); };
au.onplay = () => { Sonido.musica(true); label(); last = performance.now(); go(); }; au.onpause = () => { Sonido.musica(false); label(); }; au.onseeked = go;
$('pp').onclick = async () => {
  if (song.lines) { scrolling = !scrolling; last = performance.now(); label(); return go(); }
  if (!url) return say('Esta canción está guardada sin su audio. Vuelve a elegir el archivo para poder tocarla.');
  if (au.paused) { try { await au.play(); } catch { say('Este navegador no ha podido reproducir el audio.'); } } else au.pause();
};
$('seek').oninput = e => { if (url) { setLoop(null); au.currentTime = e.target.value/1000*song.dur; } };
$('rate').onchange = () => { au.playbackRate = +$('rate').value; };
$('loop').onclick = () => { if (loop) return setLoop(null); const n = song.bpb, a = Math.max(0, cur - mod(cur-song.shift, n)), z = a+4*n; setLoop([song.beats[a], song.beats[z] ?? song.dur-.05]); say('Repitiendo 4 compases desde aquí.'); };
function jump(i, sound) { cur = i; if (url && !song.lines) { setLoop(null); au.currentTime = song.beats[i]+.01; } if (sound && au.paused) strum(seq()[i]); mark(); hero(); }
$('grid').onclick = e => { const b = e.target.closest('[data-i]'); if (b) jump(+b.dataset.i, true); };
$('used').onclick = e => { const b = e.target.closest('[data-i]'); if (b) strum(seq()[+b.dataset.i]); };
$('hear').onclick = () => strum(live ? live.c : seq()[cur]);

/* ---------- Opciones y correcciones ---------- */
for (const i of ['view','nota','simple']) $(i).onchange = e => { opt[i] = e.target.value; ls.set('opt', opt); fillEdit(); draw(); };
$('opts').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; const k = b.dataset.s, v = song[k] + +b.dataset.d; song[k] = k === 'tr' ? (v > 11 || v < -11 ? 0 : v) : Math.max(0, Math.min(9, v)); save(); fillEdit(); draw(); };
$('bpb').onchange = e => { song.bpb = +e.target.value; save(); draw(); };
$('shift').onclick = () => { song.shift = (song.shift+1)%song.bpb; save(); draw(); };
$('easy').onclick = () => { let best; const L = [...new Map(seq().filter(Boolean).map(c => [name(c), simp(c)])).values()]; for (let k = 0; k < 8; k++) { const v = L.filter(c => !guitar(mod(c.r+song.tr-k), c.q).open).length + k*.05; if (!best || v < best.v) best = { v, k }; } song.capo = best.k; save(); draw(); say(best.k ? `Con la cejilla en el traste ${best.k} te salen las posturas más fáciles.` : 'Sin cejilla ya es como más fácil sale.'); };
function fillEdit() { const v = $('er').value; $('er').innerHTML = ES.map((_, i) => `<option value="${i}">${esc(opt.nota === 'num' ? ES[i] : note(i))}</option>`).join(''); $('er').value = v || 0; }
$('eq').innerHTML = Object.keys(QN).map(q => `<option value="${q}">${QN[q]}</option>`).join('');
$('fix').onclick = () => { const c = seq()[cur]; if (live) return; $('edit').hidden = !$('edit').hidden; if (c) { $('er').value = mod(c.r+song.tr); $('eq').value = Q[c.q] ? c.q : ''; } };
function change(all) { const L = seq(), old = L[cur], nu = { r: mod(+$('er').value-song.tr), q: $('eq').value }; let a = cur, z = cur;
  const hit = i => all ? same(L[i], old) : i >= a && i <= z; if (!all && !song.lines) { while (a > 0 && same(L[a-1], old)) a--; while (z < L.length-1 && same(L[z+1], old)) z++; }
  const idx = L.map((_, i) => hit(i)); if (song.lines) { let i = 0; for (const l of song.lines) for (const t of l) if (t.c && idx[i++]) t.c = { ...nu }; } else song.chords = L.map((c, i) => idx[i] ? { ...nu } : c);
  save(); $('edit').hidden = true; draw(); say('Acorde cambiado.'); }
$('e1').onclick = () => change(false); $('eall').onclick = () => change(true);
$('copy').onclick = async () => { let t; if (song.lines) t = $('grid').innerText; else { const n = song.bpb, L = seq(), o = []; for (let a = song.shift%n ? song.shift%n-n : 0; a < L.length; a += n) { const s = []; for (let i = Math.max(0,a); i < Math.min(L.length,a+n); i++) if (i === Math.max(0,a) || !same(L[i], L[i-1])) s.push(name(L[i])); o.push(s.join(' ')); } t = o.map((x, i) => '| '+x+((i+1)%4 ? ' ' : ' |\n')).join(''); }
  try { await navigator.clipboard.writeText(song.title+'\n\n'+t); say('Acordes copiados.'); } catch { say('El navegador no ha dejado copiar.'); } };

/* ---------- Canciones ---------- */
function open(s, blob, muestra = true) { stop(); song = Object.assign({ tr:0, capo:0, bpb:4, shift:0 }, s); cur = 0; setAudio(blob); $('edit').hidden = true; $('seek').value = 0; $('time').textContent = song.lines ? '' : '0:00 / '+fmt(song.dur); fillEdit(); draw(); label(); if (vista() === 'cancion') scrollTo(0, 0); else if (muestra) ver(true); alAbrir.forEach(f => f(song)); }
async function abre(id) { const s = ls.get('songs', []).find(s => s.id === id); if (!s) return; let b = null; try { b = await idb('readonly', t => t.get(id)); } catch {} open(s, b); }
if (innerWidth > 900) $('opts').open = true;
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
  live = { c:null, hist:[] };
  const id = setInterval(() => { an.getFloatTimeDomainData(raw); let e = 0; const off = raw.length-N*D; for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < D; j++) s += raw[off+i*D+j] || 0; x[i] = s/D; e += x[i]**2; }
    $('micinfo').textContent = 'Escuchando, '+fmt((Date.now()-t0)/1000); if (Math.sqrt(e/N) < .0015) return;
    const c = liveChroma(x, a.sampleRate/D), n = Math.hypot(...c) || 1; for (let i = 0; i < 24; i++) sm[i] = sm[i]*.72 + c[i]/n*.28;
    const b = bestChord(sm), k = b.r+'|'+b.q; votes.push(k); if (votes.length > 4) votes.shift(); if (b.v < .72 || votes.filter(v => v === k).length < 3) return;
    if (!live.c || live.c.r !== b.r || live.c.q !== b.q) { live.c = { r:b.r, q:b.q }; live.hist = [...live.hist, live.c].slice(-6); hero(); } }, 110);
  const tr = song.tr, cp = song.capo; song.tr = song.capo = 0; // en directo, sin transportar
  mic = { stop(tira) { clearInterval(id); mic = null; live = null; song.tr = tr; song.capo = cp; src.disconnect(); if (song.id === 'demo' && !tira) ver(false); hero();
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
function parseSheet(txt){let n=0;const add=(o,s)=>{const c=toma(s);if(c){n++;o.push({c,n:s.length});}return!!c;};
 const W=l=>l.replace(/\(([^()\d]*)\)/g,(a,i)=>parse(i.trim())||i.trim().split(/\s+/).every(toma)?a:'('+i.replace(/\s+/g,'_').replace(/[^\wáéíóúñü]/gi,'')+')').split(/[\s|]+/).filter(Boolean),
 real=l=>W(l).filter(x=>!RUIDO.test(x.replace(/_/g,' '))),esAc=l=>{if(TAB.test(l))return false;const r=real(l);return r.length>0&&r.every(toma);};
 const L=txt.replace(/\r/g,'').replace(CAB,(a,s,r)=>esAc(r)?s+'\n'+r:a).replace(/\t/g,'    ').split('\n');
 // ¿En qué notación está la hoja? Las líneas de nombres latinos sin sufijo no votan
 let en=0,la=0;for(const l of L)if(esAc(l)){const r=real(l).map(pela);if(r.every(x=>BARE.test(x)))continue;r.forEach(x=>LAT.test(x)?la++:en++);}
 let prev=false;const out=L.map(l=>{const o=[];let ac=esAc(l);
  if(ac){const r=real(l).map(pela);if(r.every(x=>BARE.test(x))&&(en>la||prev&&r.length>1&&new Set(r.map(x=>x.toLowerCase())).size===1))ac=false;}prev=ac;
  if(ac){l.split(/([\s|]+)/).forEach(p=>{if(p&&!add(o,p))o.push({t:p});});o.ch=1;return o;}
  l.split(/(\[[^\]\s]+\])/).forEach(p=>{if(!p)return;if(!(p[0]==='['&&add(o,p.slice(1,-1))))o.push({t:p});});return o;});
 return{lines:out.map(l=>l.ch?[{t:''},...l]:l),n};}
const cuenta = t => parseSheet(t).n;
// Primer verso, para nombrar una canción de la que no se sabe el título
const verso = lines => lines.filter(l => !l.some(t => t.c)).map(l => l.map(t => t.t).join('').trim()).find(x => x.split(/\s+/).length > 1 && !/^[\[(]|:|\|/.test(x))?.slice(0, 48);
function cifra(f, en) { // guarda una cifra ya leída; en: canción que solo tenía la ficha
  const { lines, n } = parseSheet(f.texto); if (!n) return null; lines.forEach(l => { if (l[0]?.t === '') l.shift(); });
  const h = new Float64Array(12); lines.flat().forEach(t => t.c && Q[t.c.q][0].forEach((i, k) => h[mod(t.c.r+i)] += k ? 1 : 1.6)); const k = findKey([...h]), tk = f.tono && !/capo/i.test(f.texto) && parse(f.tono);
  open({ ...en, id:en?.id || String(Date.now()), title:f.title || en?.title || verso(lines) || 'Canción sin título', lines, key:tk ? { r:tk.r, minor:/^m(?!aj)/.test(tk.q) } : { r:k.r, minor:k.minor }, info:{ ...en?.info, ...(f.artista && { artista:f.artista }), ...(f.album && { album:f.album }), ...(f.anio && { anio:f.anio }), ...(f.enlace && { enlace:f.enlace }) } });
  save(); list(); return song;
}
function guardaEn(s) { if (song === s) return save(); const a = ls.get('songs', []), i = a.findIndex(x => x.id === s.id); if (i >= 0) { a[i] = { ...s, mod:Date.now() }; ls.set('songs', a); } } // aunque ya se haya abierto otra
const tono = s => { if (!s.key) return null; const n = (opt.nota === 'en' ? EN : ES)[mod(s.key.r+(s.tr || 0))]; return { n:n+(s.key.minor ? 'm' : ''), h:hue({ r:mod(s.key.r+(s.tr || 0)) }) }; };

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
window.Canciones = { open, ver, vista, cifra, cuenta, tono, guardaEn, enLista, guardaL, cola(id) { cola = id; }, carga:take, alAbrir, idb, pon, parse, original: () => orig, listas, siguiente() { const l = listas().find(x => x.id === cola), v = l ? enLista(l) : [], i = v.findIndex(s => s.id === song.id); return i < 0 ? null : v[i+1] || null; }, abre, song: () => song, lista: list, opt, name: c => name(c), shape, strum, save, draw, acorde: () => suena(seq()[cur]), acordes: () => [...new Map(seq().map(suena).filter(Boolean).map(a => [a.n, a])).values()], fret: fretSVG, guitar, piano: pianoSVG, hasAudio: () => !!url, playing: () => !au.paused, time: () => au.currentTime, toggle: () => $('pp').onclick(), seek(t) { if (url) { setLoop(null); au.currentTime = t; } },
  key: () => note(song.key.r+song.tr)+(song.key.minor ? ' menor' : ' mayor'), shift(k, d) { const v = song[k]+d; song[k] = k === 'tr' ? (v > 11 || v < -11 ? 0 : v) : Math.max(0, Math.min(9, v)); save(); }, stop() { pide++; mic?.stop(true); stop(); label(); } };
$('practice').onclick = () => { if (!song.key || !seq().filter(Boolean).length) return say('Esta canción no tiene acordes para practicar.'); Oido.cancion({ title: song.title, key: { r: mod(song.key.r+song.tr), minor: song.key.minor }, chords: seq().filter(Boolean).map(c => ({ r: mod(c.r+song.tr), q: Q[c.q] ? SIMPLE[c.q] ?? c.q : '' })) }); };
}
