// Lector: la canción a pantalla completa, con los acordes encima de la letra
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
    else if (!txt.trim()) out.push({ bl:1 }); else if (SEC.test(txt)) out.push({ se:txt.replace(/[\[\]()]/g, '').trim() }); else if (/^\s*[a-gA-G]?[b#]?\s*\|[-\d]/.test(txt)) out.push({ ta:txt }); else out.push({ h:put(txt, []) }); } return out;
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

/* ---------- Pantalla ---------- */
const box = document.createElement('div'); box.id = 'lector'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Letra y acordes'); document.body.append(box);
const btnI = (id, ic, lab) => `<button class="icon" id="${id}" aria-label="${lab}">${Ico(ic)}</button>`;
function draw() {
  const s = C.song(), aud = !s.lines, sig = C.siguiente(); all = []; L = aud ? audioLines(s) : sheetLines(s.lines); const uniq = [...new Map(all.map(x => [C.name(x.c), x.c]))], keep = box.scrollTop;
  box.innerHTML = `<div class="lt">${btnI('l-x', 'x', 'Cerrar')}<h2 id="l-ti"></h2>${s.id === 'demo' ? '' : btnI('l-ed', 'edit', 'Cambiar título, artista y otros datos')}${btnI('l-o', 'dial', 'Ajustes')}</div><div class="lb">
    <div class="la card" id="l-a" ${prefs.open ? '' : 'hidden'} style="padding:14px"><div class="f"><span>Letra</span><div class="step"><button data-z="-2" aria-label="Letra más pequeña">A−</button><button data-z="2" aria-label="Letra más grande">A+</button></div></div><div class="f"><span>Tono</span><div class="step"><button data-tr="-1" aria-label="Bajar medio tono">−</button><output>${s.tr > 0 ? '+' : ''}${s.tr}</output><button data-tr="1" aria-label="Subir medio tono">+</button></div></div>${C.opt.view === 'g' ? `<div class="f"><span>Cejilla</span><div class="step"><button data-cp="-1" aria-label="Bajar cejilla">−</button><output>${s.capo || 'No'}</output><button data-cp="1" aria-label="Subir cejilla">+</button></div></div>` : ''}</div>
    <p class="soft" id="l-to" style="margin:6px 0">${s.key ? `Tono: ${esc(C.key())}` : ''}${s.capo && C.opt.view === 'g' ? `. Cejilla en el traste ${s.capo}` : ''}</p>
    <div class="ld">${uniq.map(([n, c]) => `<button data-u="${all.findIndex(x => x.c === c)}">${esc(n)}${C.shape(c)[0]}</button>`).join('')}</div>
    <div class="letra" style="--fz:${prefs.fz}">${L.map((l, i) => l.bl ? '<div class="bl"></div>' : l.se ? `<div class="se">${esc(l.se)}</div>` : l.ta ? `<div class="ta">${esc(l.ta)}</div>` : `<div class="li${l.so ? ' so' : ''}" data-l="${i}">${l.h}</div>`).join('')}</div>
    ${aud ? `<div class="row" style="margin:26px 0"><button id="l-e">${Ico('text')}${s.letra ? 'Cambiar o volver a sincronizar la letra' : 'Añadir la letra'}</button></div>` : ''}${s.docs?.length ? '<div id="l-docs"></div>' : ''}${sig ? `<button class="wide" id="l-sg" style="margin:26px 0">Siguiente: ${esc(sig.title)}</button>` : ''}</div>
    <div class="lp"><div><button class="go" id="l-p"></button>${aud ? `<input type="range" id="l-s" min="0" max="${s.dur}" step=".1" value="${C.time()}" aria-label="Posición">` : `<input type="range" id="l-v" min="8" max="110" value="${s.vel || prefs.vel}" aria-label="Velocidad de avance">`}</div></div><div id="l-pop"></div>`;
  titulo(); if ($('l-ed')) $('l-ed').onclick = Repertorio.edita; if (s.docs?.length) Repertorio.verDocs($('l-docs'), s); box.scrollTop = keep; cur = chord = -1; face(); if (aud) sync(true); loop();
  if (sig) $('l-sg').onclick = async () => { run = 0; await C.abre(sig.id); draw(); box.scrollTop = 0; }; $('l-x').onclick = close; $('l-o').onclick = () => { prefs.open = !prefs.open; Datos.set('lector', prefs); $('l-a').hidden = !prefs.open; box.scrollTop = 0; };
  $('l-p').onclick = () => { if (aud) C.toggle(); else { run = !run; last = performance.now(); face(); loop(); } }; if (aud) { $('l-s').oninput = e => { C.seek(+e.target.value); sync(true); }; $('l-e').onclick = edit; } else $('l-v').oninput = e => { s.vel = prefs.vel = +e.target.value; Datos.set('lector', prefs); C.save(); };
}
function titulo() { const h = $('l-ti'), s = C.song(); if (h) { h.innerHTML = esc(s.title)+(s.info?.artista ? `<small>${esc(s.info.artista)}</small>` : ''); $('l-to').textContent = (s.key ? `Tono: ${C.key()}` : '')+(s.capo && C.opt.view === 'g' ? `. Cejilla en el traste ${s.capo}` : ''); } }
const face = () => { const b = $('l-p'); if (!b) return; const on = C.song().lines ? run : C.playing(); b.innerHTML = Ico(on ? 'pause' : 'play')+(on ? 'Pausa' : C.song().lines ? 'Avanzar' : 'Tocar'); b.dataset.on = on ? 1 : ''; };
box.addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (e.target.closest('.pop') && !b) return; if ($('l-pop')) $('l-pop').innerHTML = ''; if (!d) return;
  if (d.z) { prefs.fz = Math.max(14, Math.min(34, prefs.fz+ +d.z)); Datos.set('lector', prefs); box.querySelector('.letra').style.setProperty('--fz', prefs.fz); }
  else if (d.tr) C.shift('tr', +d.tr), draw(); else if (d.cp) C.shift('capo', +d.cp), draw(); else if (d.c || d.u) pop(all[d.c ?? d.u]); });
function pop(x) { if (x.t != null && C.playing()) return C.seek(x.t); const [svg, cap] = C.shape(x.c); C.strum(x.c); $('l-pop').innerHTML = `<div class="pop">${esc(C.name(x.c))}${svg}${cap ? `<p style="font:600 14px Figtree">${esc(cap)}</p>` : ''}${x.t != null ? '<button id="l-j">Tocar desde aquí</button>' : ''}</div>`; if ($('l-j')) $('l-j').onclick = () => { C.seek(x.t); if (!C.playing()) C.toggle(); }; }
function sync(force) { // canción con audio: marca verso y acorde
  const t = C.time(); let i = -1, k = -1; L.forEach((l, j) => { if (l.t != null && l.t <= t+.1) i = j; }); all.forEach((x, j) => { if (x.t != null && x.t <= t+.05 && (k < 0 || x.t >= all[k].t)) k = j; });
  if (k !== chord) { box.querySelector('.sg.on')?.classList.remove('on'); box.querySelector(`[data-s="${k}"]`)?.classList.add('on'); chord = k; }
  if (i !== cur) { box.querySelector('.li.on')?.classList.remove('on'); const e = box.querySelector(`[data-l="${i}"]`); e?.classList.add('on'); cur = i; if (e && (!force || t > 1)) { const r = e.getBoundingClientRect(); if (force || r.top > innerHeight*.5 || r.top < 60) box.scrollTo({ top:box.scrollTop+r.top-innerHeight*.32, behavior:force ? 'auto' : suave() }); } }
  if (document.activeElement !== $('l-s') || C.playing()) $('l-s').value = t;
}
function loop() { raf ||= requestAnimationFrame(function f(t) { raf = 0; if (box.hidden || !$('l-p')) return; const aud = !C.song().lines, on = aud ? C.playing() : run; if (!!$('l-p').dataset.on !== !!on) face();
  if (aud) sync(); else if (run) { acc += Math.min(.1, (t-last)/1000)*$('l-v').value; last = t; if (acc >= 1) { box.scrollTop += acc|0; acc %= 1; } if (box.scrollTop+box.clientHeight >= box.scrollHeight-2) { run = 0; face(); } } raf = requestAnimationFrame(f); }); }

/* ---------- Añadir la letra y marcar cuándo empieza cada verso ---------- */
function edit() {
  const s = C.song(); if (C.playing()) C.toggle();
  box.innerHTML = `<div class="lt">${btnI('l-b', 'x', 'Volver')}<h2>Letra de ${esc(s.title)}</h2></div><div class="lb"><p class="soft">Pega o escribe la letra, un verso por línea. Después sonará la canción y pulsarás un botón al empezar cada verso: así los acordes caen en su palabra.</p><textarea id="l-t" style="min-height:46vh;margin:12px 0" aria-label="Letra">${esc((s.letra || []).map(l => l.x).join('\n'))}</textarea><button class="go wide" id="l-g">Sincronizar</button></div>`;
  $('l-b').onclick = draw; $('l-g').onclick = () => { const V = $('l-t').value.replace(/\r/g, '').trim().split('\n').map(x => ({ x:x.trimEnd() })); if (!V[0].x) return Aviso('Escribe o pega primero la letra.'); if (!C.hasAudio()) return Aviso('Vuelve a elegir el archivo de audio de esta canción para poder sincronizarla.'); tap(V); };
}
function tap(V) {
  const idx = V.flatMap((l, i) => l.x.trim() && !SEC.test(l.x) ? [i] : []); let n = 0;
  box.innerHTML = `<div class="lt">${btnI('l-b', 'x', 'Volver')}<h2>Marca los versos</h2><b id="l-n" class="fr"></b></div><div class="lb"><p class="soft" id="l-w" style="min-height:26px"></p><p id="l-1" class="fr" style="font-size:28px;margin:18px 0 8px;min-height:64px"></p><p id="l-2" class="soft" style="font-size:19px;min-height:56px"></p><button class="go tapz" id="l-k">Empezar la canción</button><div class="row" style="margin-top:18px"><button id="l-u">${Ico('back')}Deshacer</button><button id="l-f">Terminar aquí</button></div></div>`;
  const show = () => { $('l-n').textContent = `${n}/${idx.length}`; $('l-1').textContent = V[idx[n]]?.x || ''; $('l-2').textContent = V[idx[n+1]]?.x || ''; $('l-w').textContent = C.playing() || n ? 'Pulsa justo cuando empiece este verso' : 'Primer verso'; };
  const done = () => { if (C.playing()) C.toggle(); const s = C.song(); if (n) { s.letra = V; C.save(); } C.seek(0); draw(); if (n) Aviso('Letra sincronizada. Dale a Tocar.'); }; C.seek(0); show();
  $('l-k').onclick = () => { if (!C.playing()) { C.toggle(); $('l-k').textContent = 'Empieza ahora'; return setTimeout(show, 60); } V[idx[n]].t = Math.max(0, +(C.time()-.12).toFixed(2)); n++; if (n >= idx.length) return done(); show(); };
  $('l-u').onclick = () => { if (!n) return; n--; const t = V[idx[n]].t; delete V[idx[n]].t; C.seek(Math.max(0, t-4)); show(); }; $('l-f').onclick = done; $('l-b').onclick = () => { if (C.playing()) C.toggle(); draw(); };
}
async function open() { box.hidden = false; document.body.style.overflow = 'hidden'; run = 0; draw(); box.scrollTop = 0; loop(); $('l-x').focus({ preventScroll:true }); try { wake = await navigator.wakeLock?.request('screen'); } catch {} }
function close() { if (box.hidden) return; box.hidden = true; box.innerHTML = ''; run = 0; document.body.style.overflow = ''; try { wake?.release(); } catch {} wake = null; if (C.playing()) C.toggle(); C.draw(); }
addEventListener('keydown', e => { if (box.hidden || /TEXTAREA|INPUT/.test(e.target.tagName)) return; if (e.key === 'Escape') close(); else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); ($('l-p') || $('l-k'))?.click(); } });
return { open, close, isCh, titulo };
})();
document.getElementById("leer").onclick = Lector.open;
