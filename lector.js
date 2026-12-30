// Lector: la canción abierta. Solo letra y acordes, con las herramientas en una barra a la derecha
const Lector = (() => {
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';');
const C = Canciones, prefs = Object.assign({ fz:18, vel:30 }, Datos.get('lector', {}));
let L = [], cur = -1, chord = -1, run = 0, raf, last = 0, acc = 0, wake;

/* ---------- Texto y acordes -> palabras con su acorde encima ---------- */
const isCh = l => l.some(t => t.c) && l.every(t => t.c || /^[\s|()x\d.,:-]*$/i.test(t.t));
const SEC = /^\s*[\[(]?\s*(intro|estrofa|verso|verse|estribillo|coro|chorus|refr[aã]o|puente|bridge|pre-?coro|pre-?estribillo|solo|final|outro|interludio|parte)\b[^\])]*[\])]?\s*:?\s*$/i;
const raw = l => l.map(t => t.c ? '['+'x'.repeat(Math.max(0, t.n))+']' : t.t).join(''), plain = l => l.map(t => t.c ? '' : t.t).join('');
function put(text, marks) { // marks: [{ i: posición, c, t }]
  marks = marks.slice().sort((a, b) => a.i-b.i); let h = '', k = 0; const words = text.match(/\S+\s*|\s+/g) || []; let p = 0;
  const btn = m => `<button data-c="${m.k}">${esc(C.name(m.c))}</button>`;
  for (const w of words) { const cuts = []; while (k < marks.length && marks[k].i < p+w.length) cuts.push(marks[k++]); let s = '', at = 0; if (!cuts.length) s = `<span class="sg">${esc(w)}</span>`;
    cuts.forEach((m, j) => { const i = Math.max(0, m.i-p); if (i > at) s += `<span class="sg">${esc(w.slice(at, i))}</span>`; at = Math.max(at, i); const e = cuts[j+1] ? Math.max(at, cuts[j+1].i-p) : w.length; s += `<span class="sg" data-s="${m.k}">${btn(m)}${esc(w.slice(at, e)) || '&nbsp;'}</span>`; at = e; }); h += `<span class="wd">${s}</span>`; p += w.length; }
  for (; k < marks.length; k++) h += `<span class="sg" data-s="${marks[k].k}">${btn(marks[k])}</span>`; return h;
}
let all = []; const reg = (c, t) => { all.push({ c, t }); return all.length-1; };
function sheetLines(lines) {
  const out = []; for (let i = 0; i < lines.length; i++) { const l = lines[i], txt = plain(l);
    if (isCh(l)) { const m = []; let p = 0; for (const t of l) { if (t.c) { m.push({ i:p, c:t.c, k:reg(t.c) }); p += t.n; } else p += t.t.length; } const nx = lines[i+1], low = nx && !nx.some(t => t.c) && plain(nx).trim() && !SEC.test(plain(nx)) && !/^\s*[a-gA-G]?[b#]?\s*\|[-\d]/.test(plain(nx)); out.push(low ? { h:put(plain(nx), m) } : { h:put('', m), so:1 }); if (low) i++; }
    else if (l.some(t => t.c)) { const m = []; let s = ''; for (const t of l) t.c ? m.push({ i:s.length, c:t.c, k:reg(t.c) }) : s += t.t; out.push(s.trim() ? { h:put(s, m) } : { h:put('', m), so:1 }); }
    else if (!txt.trim()) out.push({ bl:1 }); else if (SEC.test(txt) || /^\s*\[[^\]]+\]\s*$/.test(txt)) out.push({ se:txt.replace(/[\[\]()]/g, '').trim() }); else if (/^\s*[a-gA-G]?[b#]?\s*\|[-\d]/.test(txt)) out.push({ ta:txt }); else out.push({ h:put(txt, []) }); } return out;
}
function changes(s) { const o = []; s.chords.forEach((c, i) => { const p = s.chords[i-1]; if (c && !(i && p && C.name(p) === C.name(c))) o.push({ c, t:s.beats[i], bar:Math.floor((i-s.shift)/s.bpb) }); }); return o; }
function audioLines(s) { // el tiempo de cada verso decide sobre qué palabra cae cada acorde
  const ch = changes(s), out = [], solo = (a, b) => { const x = ch.filter(c => c.t >= a && c.t < b-.05); for (let i = 0; i < x.length; i += 4) out.push({ so:1, t:x[i].t, h:put('', x.slice(i, i+4).map(c => ({ i:0, c:c.c, k:reg(c.c, c.t) }))) }); };
  if (!s.letra?.some(l => l.t != null)) { solo(0, 1e9); return out; }
  const V = s.letra, timed = V.filter(l => l.t != null); solo(0, timed[0].t-.35);
  V.forEach(l => { if (!l.x.trim()) return out.push({ bl:1 }); if (l.t == null) return out.push(SEC.test(l.x) ? { se:l.x.replace(/[\[\]()]/g, '').trim() } : { h:put(l.x, []) });
    const nx = timed[timed.indexOf(l)+1]?.t ?? s.dur, end = Math.min(nx, l.t+Math.max(3, l.x.length*.17+2)), st = [0]; for (const m of l.x.matchAll(/\s+\S/g)) st.push(m.index+m[0].length-1);
    const on = ch.filter(c => c.t <= l.t+.35).at(-1), m = on ? [{ i:0, c:on.c, k:reg(on.c, Math.max(on.t, l.t)) }] : []; for (const c of ch) if (c.t > l.t+.35 && c.t < end-.25) { const p = l.x.length*(c.t-l.t)/(end-l.t); m.push({ i:st.reduce((a, b) => Math.abs(b-p) < Math.abs(a-p) ? b : a), c:c.c, k:reg(c.c, c.t) }); }
    out.push({ t:l.t, h:put(l.x, m) }); if (nx-end > 1) solo(end-.25, nx-.35); }); return out;
}

// Solo la letra: fuera acordes, tablaturas y los apartados que solo tenían eso. Un «Estribillo» sin nada debajo se queda: manda repetirlo
const TAB = /^\s*[a-gA-G]?[b#]?\s*\|[-\d]/;
function soloLetra(s) {
  const out = []; let se = null; const fin = () => { if (se?.ch && out.at(-1) === se) out.pop(); se = null; }, toca = () => { if (se) se.ch = 1; };
  for (const l of s.lines || (s.letra || []).map(l => [l])) { const crudo = s.lines ? plain(l) : l[0].x, x = crudo.replace(/\s+/g, ' ').trim();
    if (s.lines && isCh(l) || TAB.test(crudo) || (crudo.match(/-/g) || []).length > 5) toca(); else if (!x) { if (out.length && !out.at(-1).bl && out.at(-1) !== se) out.push({ bl:1 }); }
    else if (SEC.test(x) || /^\[[^\]]+\]$/.test(x)) { fin(); out.push(se = { se:x.replace(/[\[\]()]/g, '').trim() }); if (s.lines && l.some(t => t.c)) toca(); } else { out.push({ x, t:l[0]?.t?.toFixed ? l[0].t : undefined }); se = null; } }
  fin(); while (out.at(-1)?.bl) out.pop(); return out;
}

/* ---------- Pantalla ---------- */
const box = document.createElement('div'); box.id = 'lector'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Letra y acordes'); document.body.append(box);
const btnI = (id, ic, lab) => `<button class="icon" id="${id}" aria-label="${lab}">${Ico(ic)}</button>`;
const FLE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5v13M2 15l3 3 3-3M12 5v13M9 15l3 3 3-3M19 19V6M16 9l3-3 3 3"/></svg>', AA = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 19L8 5l6 14M4.200 14h7.600M16 19l3-8 3 8M17 16.500h4"/></svg>', DIA = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4zM9.300 4v16M14.700 4v16M4 9.300h16M4 14.700h16"/><circle cx="9.300" cy="12" r="1.600" fill="currentColor"/><circle cx="14.700" cy="6.700" r="1.600" fill="currentColor"/></svg>';
let modo = null, vuelo = null, solo = false; // modo: letra o compases, si hay audio; vuelo: ajuste abierto junto a la barra; solo: letra sin acordes
const conAudio = () => !C.song().lines, enLetra = () => solo || !conAudio() || modo === 'letra';
function draw() {
  const s = C.song(), aud = conAudio(), sig = C.siguiente(), hay = C.seq().some(Boolean); if (aud) { modo ||= s.letra ? 'letra' : 'compases'; if (!s.letra) solo = false; } all = []; L = solo ? soloLetra(s) : !enLetra() ? [] : aud ? audioLines(s) : sheetLines(s.lines); const keep = box.scrollTop, it = (id, ic, n, x = '') => `<button id="${id}" ${x}>${ic}<span>${n}</span></button>`;
  box.innerHTML = `<div class="lt">${btnI('l-x', 'atras', 'Volver a tus canciones')}${s.id === 'demo' ? '<h2 id="l-ti"></h2>' : '<h2><button id="l-ti" data-ficha title="Cambiar título, artista y otros datos"></button></h2>'}</div><div class="lb"><div id="l-to"></div>
    ${solo ? '<div id="l-id"></div>' : ''}${aud && !solo ? `<div class="lm" role="group" aria-label="Qué ver"><button data-mo="compases" aria-pressed="${modo === 'compases'}">Compases</button><button data-mo="letra" aria-pressed="${modo === 'letra'}">${s.letra ? 'Letra y acordes' : 'Añadir letra'}</button></div>` : ''}
    <div class="ld" id="l-ld" hidden></div>
    ${enLetra() ? `<div class="letra" style="--fz:${prefs.fz}">${L.map((l, i) => l.bl ? '<div class="bl"></div>' : l.se ? `<div class="se">${esc(l.se)}</div>` : l.ta ? `<div class="ta">${esc(l.ta)}</div>` : `<div class="li${l.so ? ' so' : ''}" data-l="${i}">${solo ? verso(l.x) : l.h}</div>`).join('') || '<p class="soft">Esta canción no tiene letra guardada, solo acordes.</p>'}</div>` : `<div id="grid">${C.compases()}</div>`}
    ${s.docs?.length && !solo ? '<div id="l-docs"></div>' : ''}${sig ? `<button class="wide" id="l-sg" style="margin:26px 0">Siguiente: ${esc(sig.title)}</button>` : ''}</div>
    <div class="lr" id="l-r" role="toolbar" aria-orientation="vertical" aria-label="Herramientas"><button class="go" id="l-p"></button><div class="lh">${it('l-le', Ico('text'), 'Letra', `aria-pressed="${solo}" title="Solo la letra, sin acordes"`)}${hay && !solo ? it('l-tn', Ico('fork'), 'Tono', 'data-v="tono"')+it('l-ac', DIA, 'Acordes', 'data-panel="p-ver"') : ''}${it('l-tx', AA, 'Tamaño', 'data-v="texto"')}${hay && !solo ? it('l-ri', FLE, 'Ritmo') : ''}${it('l-in', Ico('keys'), 'Instrum.', 'aria-label="Instrumentos" data-instr="" title="Teclado, guitarra y batería"')}${it('l-vi', Ico('video'), 'Vídeo', 'data-panel="p-video" title="Tutorial en vídeo"')}${s.id === 'demo' ? '' : `<a id="l-sp" target="_blank" rel="noopener" aria-label="Buscar la canción en Spotify" title="Buscarla en Spotify">${Ico('sound')}<span>Spotify</span></a>`}${aud ? it('l-pi', Ico('stack'), 'Pistas', 'data-panel="p-tocar" title="Quitar la voz o un instrumento"') : ''}${it('l-ma', Ico('more'), 'Más')}</div><button id="l-oc"></button></div><div id="l-vu"></div><div id="l-pop"></div>`;
  titulo(); idiomas(); tira(); pliega(); vuela(); if (s.docs?.length && !solo) Repertorio.verDocs($('l-docs'), s); box.scrollTop = keep; cur = chord = -1; face(); if (aud) sync(true); loop(); $('vel').value = s.vel || prefs.vel;
  if (sig) $('l-sg').onclick = async () => { run = 0; const a = solo; await C.abre(sig.id); if (a) sinAcordes(true); }; $('l-le').onclick = () => sinAcordes(!solo); $('l-x').onclick = () => $('volver').click(); if ($('l-ri')) $('l-ri').onclick = Ritmo.abre; $('l-ma').onclick = otros;
  $('l-oc').onclick = () => { prefs.plegada = !prefs.plegada; Datos.set('lector', prefs); vuelo = null; vuela(); pliega(); };
  $('l-p').onclick = () => { if (aud) C.toggle(); else { run = !run; last = performance.now(); face(); loop(); } };
}
function sinAcordes(si) { if (si && conAudio() && !C.song().letra) { solo = true; return edit(); } solo = si; vuelo = null; draw(); box.scrollTop = 0; if (conAudio()) { cur = -1; sync(true); } $('l-le').focus({ preventScroll:true }); }

/* ---------- Traducción de la letra ---------- */
let obra = null; // traducción en marcha: { id, txt }
const T = Traducir, tiene = (o, k) => !!o && Object.hasOwn(o, k), versos = () => [...new Set(L.filter(l => l.x && /\p{L}/u.test(l.x)).map(l => l.x))];
function par(s) { const de = s.trad?.de || T.detecta(versos()) || 'en', q = s.trad?.a || prefs.idioma || 'es'; return { de, a:q !== de ? q : de === 'es' ? 'en' : 'es' }; }
const hechos = (s, a) => s.trad?.v?.[a]; // { verso: traducción }
function verso(x) { const s = C.song(), { de, a } = par(s), H = hechos(s, a); return `<span lang="${de}">${esc(x)}</span>`+(!s.trad?.no && tiene(H, x) ? `<span class="tr" lang="${a}">${esc(H[x])}</span>` : ''); }
function idiomas() { // la fila de encima de la letra
  const e = $('l-id'), s = C.song(); if (!e) return; const V = versos(); e.hidden = !V.length; if (!V.length) return;
  const { de, a } = par(s), H = hechos(s, a), falta = V.filter(v => !tiene(H, v)), k = de+a, ya = Datos.get('traductor', []).includes(k), op = (x, no) => Object.entries(T.IDIOMAS).filter(([i]) => i !== no).map(([i, n]) => `<option value="${i}"${i === x ? ' selected' : ''}>${n}</option>`).join('');
  e.innerHTML = `<div class="tl"><select id="t-de" aria-label="Idioma de la letra">${op(de)}</select>${Ico('next')}<select id="t-a" aria-label="Traducir al">${op(a, de)}</select><button id="t-ok">${falta.length ? 'Traducir' : s.trad.no ? 'Ver traducción' : 'Ocultar traducción'}</button></div><p class="soft" id="t-e" role="status">${obra ? esc(obra.txt) : falta.length && !ya ? `La primera vez se descargan unos ${T.peso(de, a)} MB. Se traduce en tu dispositivo.` : ''}</p>`;
  for (const i of ['t-de','t-a','t-ok']) $(i).disabled = !!obra;
  $('t-de').onchange = x => { const n = x.target.value; s.trad = { de:n, a:a === n ? undefined : a }; C.save(); draw(); }; // era otro idioma: lo traducido no vale
  $('t-a').onchange = x => { prefs.idioma = x.target.value; Datos.set('lector', prefs); s.trad = { ...s.trad, de, a:prefs.idioma, no:false }; C.save(); draw(); };
  $('t-ok').onclick = () => { if (falta.length) return traduce(s.id, falta, de, a); s.trad.no = !s.trad.no; C.save(); draw(); };
}
async function traduce(id, V, de, a) {
  if (!T.vale()) return Aviso('Este navegador es antiguo y no puede traducir. Actualízalo y vuelve a probar.');
  const di = t => { if (!obra || obra.txt === t) return; obra.txt = t; if ($('t-e')) $('t-e').textContent = t; }; obra = { id, txt:'Preparando el traductor…' }; idiomas(); let r, mal = '';
  try { r = await T.versos(V, de, a, (q, n) => di(q === 'baja' ? `Preparando el traductor: ${Math.round(n*100)} %` : `Traduciendo: ${Math.round(n*100)} %`)); }
  catch (e) { console.warn(e); mal = !navigator.onLine || /red|fetch|network|load failed/i.test(e.message) ? 'No he podido descargar el traductor. Prueba otra vez con conexión.' : 'No he podido traducir aquí. Puede que falte memoria: cierra otras pestañas y prueba otra vez.'; }
  obra = null; if (r) { const ya = Datos.get('traductor', []); if (!ya.includes(de+a)) Datos.set('traductor', [...ya, de+a]);
    const s = C.song().id === id ? C.song() : Datos.get('songs', []).find(x => x.id === id); if (s) { s.trad = { ...s.trad, de, a, no:false, v:{ ...s.trad?.v, [a]:{ ...hechos(s, a), ...r } } }; C.guardaEn(s); } }
  if (mal) Aviso(mal); if (!box.hidden && solo && $('l-id')) r && C.song().id === id ? draw() : idiomas(); else if (r) Aviso('La letra ya está traducida.');
}
function tira() { // dibujos encima de la letra
  const e = $('l-ld'); if (!e) return; const U = prefs.tira && enLetra() && C.opt.view !== 'n' ? [...new Map(all.map(x => [C.name(x.c), x.c]))] : []; e.hidden = !U.length;
  e.innerHTML = U.map(([n, c]) => `<button data-u="${all.findIndex(x => x.c === c)}">${esc(n)}${C.shape(c)[0]}</button>`).join('');
}
function pliega() { const o = !!prefs.plegada; box.classList.toggle('plegada', o); $('l-oc').innerHTML = Ico(o ? 'atras' : 'next')+(o ? '' : '<span>Ocultar</span>'); $('l-oc').setAttribute('aria-label', o ? 'Mostrar las herramientas' : 'Ocultar las herramientas'); $('l-oc').setAttribute('aria-expanded', !o); }
function vuela() { // ajustes que se cambian viendo la canción
  const v = $('l-vu'), s = C.song(); if (!v) return; for (const b of box.querySelectorAll('[data-v]')) b.setAttribute('aria-expanded', b.dataset.v === vuelo); const paso = (k, n, val, a, b) => `<div class="f"><span>${n}</span><div class="step"><button data-${k}="-1" aria-label="${a}">−</button><output>${val}</output><button data-${k}="1" aria-label="${b}">+</button></div></div>`;
  v.innerHTML = !vuelo ? '' : `<div class="vu">${vuelo === 'texto' ? `<div class="f"><span>Tamaño de la letra</span><div class="step"><button data-z="-2" aria-label="Letra más pequeña">A−</button><output>${prefs.fz}</output><button data-z="2" aria-label="Letra más grande">A+</button></div></div>` : paso('tr', `Tono${s.key ? ': '+esc(C.key()) : ''}`, (s.tr > 0 ? '+' : '')+s.tr, 'Bajar medio tono', 'Subir medio tono')+(s.key && C.opt.nota !== 'num' ? `<div class="sb" role="group" aria-label="Cómo escribir las notas">${[['Sostenidos', '♯', 0], ['Bemoles', '♭', 1]].map(([n, x, b]) => `<button data-sb="${b}" aria-pressed="${C.bemoles() === !!b}" aria-label="${n}">Con ${x}</button>`).join('')}</div>` : '')+(C.opt.view === 'g' ? paso('cp', 'Cejilla en traste', s.capo || 'No', 'Bajar cejilla', 'Subir cejilla')+'<button id="l-fa">La más fácil</button>' : '')+(s.tr ? '<button id="l-or">Volver al tono original</button>' : '')}</div>`;
  if ($('l-fa')) $('l-fa').onclick = C.facil; if ($('l-or')) $('l-or').onclick = () => { s.tr = 0; C.save(); C.draw(); };
}
function otros() { const s = C.song(), a = conAudio(), hay = C.seq().some(Boolean); $('o-ficha').hidden = s.id === 'demo'; $('o-letra').hidden = !a; $('o-lt').textContent = s.letra ? 'Cambiar o sincronizar la letra' : 'Añadir la letra'; $('o-fix').hidden = $('copy').hidden = $('practice').hidden = !hay; Panel.abre('p-otros'); }
$('o-letra').onclick = () => { Panel.cierra(); edit(); }; $('o-fix').onclick = () => { Panel.cierra(); Aviso('Toca en la canción el acorde que quieras cambiar y pulsa Corregir.'); };
const letraTira = () => { $('tira').textContent = prefs.tira ? 'Quitar los dibujos de encima de la letra' : 'Ver también los dibujos encima de la letra'; $('tira').setAttribute('aria-pressed', !!prefs.tira); }; letraTira();
$('tira').onclick = () => { prefs.tira = !prefs.tira; Datos.set('lector', prefs); letraTira(); draw(); };
$('vel').oninput = e => { C.song().vel = prefs.vel = +e.target.value; Datos.set('lector', prefs); }; $('vel').onchange = () => C.save();
const spotify = s => 'https://open.spotify.com/search/'+encodeURIComponent([s.title, s.info?.artista].filter(Boolean).join(' '));
function titulo() { // nombre, y en pequeño el tono, la velocidad y el ritmo
  const h = $('l-ti'), s = C.song(); if (!h) return; if ($('l-sp')) $('l-sp').href = spotify(s); h.innerHTML = `<b>${esc(s.title)}</b>`+(s.info?.artista ? `<small>${esc(s.info.artista)}</small>` : ''); const hay = C.seq().some(Boolean);
  $('l-to').innerHTML = !hay || solo ? '' : `${s.key ? `<button data-v="tono"><span>Tono: <b>${esc(C.key())}</b>${s.capo && C.opt.view === 'g' ? `, cejilla ${s.capo}` : ''}</span></button>` : ''}<button id="l-rt" aria-label="Ritmo de guitarra${Ritmo.propio(s) ? '' : ' sugerido'}: ${Ritmo.lee(Ritmo.de(s))}">${s.bpm ? `<b>${Math.round(s.bpm)}</b> bpm` : ''}${Ritmo.mini(Ritmo.de(s))}${Ritmo.propio(s) ? '' : '<i>sugerido</i>'}</button>`; if ($('l-rt')) $('l-rt').onclick = Ritmo.abre;
}
function barra() { // la de abajo solo sale mientras avanza o suena
  const on = !box.hidden && !!$('l-r') && (conAudio() ? C.hasAudio() && (C.playing() || C.time() > 0) : !!run), p = $('play'); if (p.hidden !== on) return; p.hidden = !on; $('pvel').hidden = conAudio(); for (const i of ['seek','time','loop','rate']) $(i).hidden = !conAudio(); document.body.classList.toggle('conplay', on);
}
const face = () => { const b = $('l-p'); if (b) { const on = conAudio() ? C.playing() : run; b.innerHTML = Ico(on ? 'pause' : 'play')+`<span>${on ? 'Pausa' : conAudio() ? 'Tocar' : 'Avanzar'}</span>`; b.setAttribute('aria-label', on ? 'Pausa' : conAudio() ? 'Tocar' : 'Avanzar la letra sola'); b.dataset.on = on ? 1 : ''; } barra(); };
box.addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (e.target.closest('.pop,.vu') && !b) return; if (d?.fo) return otra(+d.fo); if ($('l-pop')) $('l-pop').innerHTML = ''; if (vuelo && !e.target.closest('.vu,[data-v]')) { vuelo = null; vuela(); } if (!d) return;
  if (d.z) { prefs.fz = Math.max(12, Math.min(34, prefs.fz+ +d.z)); Datos.set('lector', prefs); box.querySelector('.letra')?.style.setProperty('--fz', prefs.fz); vuela(); }
  else if (d.v) { vuelo = vuelo === d.v ? null : d.v; vuela(); } else if (d.mo) { if (d.mo === 'letra' && !C.song().letra) return edit(); modo = d.mo; draw(); }
  else if (d.sb) C.escribe(d.sb === '1'); else if (d.tr) C.shift('tr', +d.tr), C.draw(); else if (d.cp) C.shift('capo', +d.cp), C.draw(); else if (d.c || d.u) pop(all[d.c ?? d.u], +(d.c ?? d.u));
  else if (d.i) { const i = +d.i, on = C.playing(); C.jump(i); sync(); if (!on) pop({ c:C.seq()[i] }, i); } });
let vista = null; // acorde del recuadro abierto
function dibuja() { // el dibujo del recuadro, y en guitarra las flechas para probar otra forma
  const c = vista, [svg, cap] = c ? C.shape(c, true) : ['', '']; let h = svg+(cap ? `<p>${esc(cap)}</p>` : '');
  if (c && C.opt.view === 'g') { const m = C.enMano(c), i = m.L.findIndex(x => x.id === m.id); if (m.L.length > 1 && i >= 0) h += `<p class="soft">${esc(Mastil.pie(m.r, m.L[i]))}</p><div class="fo"><button data-fo="-1" aria-label="Forma anterior">${Ico('atras')}</button><button id="l-fo" aria-label="Ver todas las formas. Forma ${i+1} de ${m.L.length}">Forma ${i+1} de ${m.L.length}</button><button data-fo="1" aria-label="Forma siguiente">${Ico('next')}</button></div>`; }
  $('l-di').innerHTML = h; if ($('l-fo')) $('l-fo').onclick = () => Mastil.formas(c);
}
function otra(d) { const m = C.enMano(vista), i = m.L.findIndex(x => x.id === m.id); C.ponForma(vista, m.L[(i+d+m.L.length)%m.L.length].id); dibuja(); $('l-pop').querySelector(`[data-fo="${d}"]`).focus(); C.strum(vista); }
function pop(x, k) { if (x.t != null && C.playing()) return C.seek(x.t); const s = C.song(), i = x.t == null ? k : Math.max(0, s.beats.findLastIndex(b => b <= x.t+.03)); if (!conAudio() && x.c) C.jump(i); C.strum(x.c);
  $('l-pop').innerHTML = `<div class="pop">${esc(C.name(x.c))}<div id="l-di"></div><div>${conAudio() && C.hasAudio() ? '<button id="l-j">Desde aquí</button>' : ''}<button id="l-co">Corregir</button></div></div>`; vista = x.c; dibuja(); $('l-co').onclick = () => C.corrige(i); if ($('l-j')) $('l-j').onclick = () => { C.seek(x.t ?? s.beats[i]+.01); if (!C.playing()) C.toggle(); }; }
function sync(force) { // canción con audio: marca verso y acorde
  if (!enLetra()) { const b = [...box.querySelectorAll('#grid [data-i]')].findLast(e => +e.dataset.i <= C.cur()); if (!b || b.classList.contains('on')) return; box.querySelector('#grid .on')?.classList.remove('on'); b.classList.add('on'); const r = b.getBoundingClientRect(); if (C.playing() && (r.bottom > innerHeight*.62 || r.top < 60)) box.scrollTo({ top:box.scrollTop+r.top-innerHeight*.3, behavior:suave() }); return; }
  const t = C.time(); let i = -1, k = -1; L.forEach((l, j) => { if (l.t != null && l.t <= t+.1) i = j; }); all.forEach((x, j) => { if (x.t != null && x.t <= t+.05 && (k < 0 || x.t >= all[k].t)) k = j; });
  if (k !== chord) { box.querySelector('.sg.on')?.classList.remove('on'); box.querySelector(`[data-s="${k}"]`)?.classList.add('on'); chord = k; }
  if (i !== cur) { box.querySelector('.li.on')?.classList.remove('on'); const e = box.querySelector(`[data-l="${i}"]`); e?.classList.add('on'); cur = i; if (e && (!force || t > 1)) { const r = e.getBoundingClientRect(); if (force || r.top > innerHeight*.5 || r.top < 60) box.scrollTo({ top:box.scrollTop+r.top-innerHeight*.32, behavior:force ? 'auto' : suave() }); } }
}
function loop() { raf ||= requestAnimationFrame(function f(t) { raf = 0; if (box.hidden || !$('l-p')) return; const aud = conAudio(), on = aud ? C.playing() : run; if (!!$('l-p').dataset.on !== !!on) face(); else barra();
  if (aud) sync(); else if (run) { acc += Math.min(.1, (t-last)/1000)*$('vel').value; last = t; if (acc >= 1) { box.scrollTop += acc|0; acc %= 1; } if (box.scrollTop+box.clientHeight >= box.scrollHeight-2) { run = 0; face(); } } raf = requestAnimationFrame(f); }); }

/* ---------- Añadir la letra y marcar cuándo empieza cada verso ---------- */
function edit() {
  const s = C.song(); run = 0; if (C.playing()) C.toggle();
  box.innerHTML = `<div class="lt">${btnI('l-b', 'x', 'Volver')}<h2>Letra de ${esc(s.title)}</h2></div><div class="lb"><p class="soft">Pega o escribe la letra, un verso por línea. Después sonará la canción y pulsarás un botón al empezar cada verso: así los acordes caen en su palabra.</p><textarea id="l-t" style="min-height:46vh;margin:12px 0" aria-label="Letra">${esc((s.letra || []).map(l => l.x).join('\n'))}</textarea><button class="go wide" id="l-g">Sincronizar</button></div>`; barra();
  $('l-b').onclick = draw; $('l-g').onclick = () => { const V = $('l-t').value.replace(/\r/g, '').trim().split('\n').map(x => ({ x:x.trimEnd() })); if (!V[0].x) return Aviso('Escribe o pega primero la letra.'); if (!C.hasAudio()) return Aviso('Vuelve a elegir el archivo de audio de esta canción para poder sincronizarla.'); tap(V); };
}
function tap(V) {
  const idx = V.flatMap((l, i) => l.x.trim() && !SEC.test(l.x) ? [i] : []); let n = 0;
  box.innerHTML = `<div class="lt">${btnI('l-b', 'x', 'Volver')}<h2>Marca los versos</h2><b id="l-n" class="fr"></b></div><div class="lb"><p class="soft" id="l-w" style="min-height:26px"></p><p id="l-1" class="fr" style="font-size:28px;margin:18px 0 8px;min-height:64px"></p><p id="l-2" class="soft" style="font-size:19px;min-height:56px"></p><button class="go tapz" id="l-k">Empezar la canción</button><div class="row" style="margin-top:18px"><button id="l-u">${Ico('back')}Deshacer</button><button id="l-f">Terminar aquí</button></div></div>`;
  const show = () => { $('l-n').textContent = `${n}/${idx.length}`; $('l-1').textContent = V[idx[n]]?.x || ''; $('l-2').textContent = V[idx[n+1]]?.x || ''; $('l-w').textContent = C.playing() || n ? 'Pulsa justo cuando empiece este verso' : 'Primer verso'; };
  const done = () => { if (C.playing()) C.toggle(); const s = C.song(); if (n) { s.letra = V; modo = 'letra'; C.save(); } C.seek(0); draw(); if (n) Aviso('Letra sincronizada. Dale a Tocar.'); }; C.seek(0); show();
  $('l-k').onclick = () => { if (!C.playing()) { C.toggle(); $('l-k').textContent = 'Empieza ahora'; return setTimeout(show, 60); } V[idx[n]].t = Math.max(0, +(C.time()-.12).toFixed(2)); n++; if (n >= idx.length) return done(); show(); };
  $('l-u').onclick = () => { if (!n) return; n--; const t = V[idx[n]].t; delete V[idx[n]].t; C.seek(Math.max(0, t-4)); show(); }; $('l-f').onclick = done; $('l-b').onclick = () => { if (C.playing()) C.toggle(); draw(); };
}
async function open() { const ya = !box.hidden; box.hidden = false; document.body.style.overflow = 'hidden'; run = 0; modo = vuelo = null; solo = false; draw(); box.scrollTop = 0; if (ya) return; $('l-x').focus({ preventScroll:true }); try { wake = await navigator.wakeLock?.request('screen'); } catch {} }
function close() { if (box.hidden) return; box.hidden = true; box.innerHTML = ''; run = 0; barra(); document.body.style.overflow = ''; try { wake?.release(); } catch {} wake = null; if (C.playing()) C.toggle(); }
const pinta = () => { if (!box.hidden && $('l-r')) draw(); };
addEventListener('keydown', e => { if (box.hidden || /TEXTAREA|INPUT/.test(e.target.tagName)) return; if (e.key === 'Escape') { if (vuelo || $('l-pop')?.innerHTML) { vuelo = null; vuela(); $('l-pop').innerHTML = ''; } else if ($('l-b')) $('l-b').click(); else $('l-x').click(); } else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); ($('l-p') || $('l-k'))?.click(); } });
return { open, close, isCh, titulo, pinta, tira, letra() { if (!C.song().letra) return edit(); modo = 'letra'; draw(); }, soloLetra };
})();
