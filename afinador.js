// Apartado Afinador: guitarra, bajo, ukelele y cromático
const Afinador = (() => {
const $ = i => document.getElementById(i), ES = ['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'], EN = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const bem = x => x.replace('Do#','Reb').replace('Re#','Mib').replace('Fa#','Solb').replace('Sol#','Lab').replace('La#','Sib').replace('C#','Db').replace('D#','Eb').replace('F#','Gb').replace('G#','Ab').replace('A#','Bb');
const nm = m => { const n = (Datos.get('opt', {}).nota === 'en' ? EN : ES)[((m%12)+12)%12]; return /abajo/.test(o.t) ? bem(n) : n; };
const T = { Guitarra: { 'Estándar':[40,45,50,55,59,64], 'Medio tono abajo':[39,44,49,54,58,63], 'Un tono abajo':[38,43,48,53,57,62], 'Drop D':[38,45,50,55,59,64], 'DADGAD':[38,45,50,55,57,62], 'Sol abierto':[38,43,50,55,59,62], '7 cuerdas':[35,40,45,50,55,59,64] },
  Bajo: { '4 cuerdas':[28,33,38,43], '5 cuerdas':[23,28,33,38,43], '6 cuerdas':[23,28,33,38,43,48], 'Drop D':[26,33,38,43], 'Medio tono abajo':[27,32,37,42] },
  Ukelele: { 'Estándar (Sol agudo)':[67,60,64,69], 'Sol grave':[55,60,64,69], 'Barítono':[50,55,59,64], 'Un tono arriba':[69,62,66,71] }, 'Cromático': { 'Cualquier nota':[] } };
let o = Object.assign({ i:'Guitarra', t:'Estándar', a:440 }, Datos.get('afinador', {})); if (!T[o.i]?.[o.t]) o = { i:'Guitarra', t:'Estándar', a:440 };
let sel = null, mic = null, timer, raf = 0, desde = 0, fuera = 0, dicho = 0, cual = null, ok = false, wake = null, done = new Set(), mute = 0, pide = 0, oido = null, meta = null, pos = 0, nivel = 0;
// La regla se estira en el centro: 5 centésimas ya se ven claras, y 50 siguen cabiendo
const sitio = c => Math.sign(c)*Math.min(1, Math.abs(c)/50)**.75, quieto = matchMedia('(prefers-reduced-motion:reduce)');
$('s-afinador').innerHTML = `<div class="afc"><h1>Afinador</h1><button id="ap" data-panel="p-af"><span id="ai"></span>${Ico('dial')}</button></div>
<section id="af"><div class="afb"><p id="as" hidden><i></i><i></i><i></i><i></i><i></i><span>Te escucho</span></p><button id="ago" class="go"></button></div>
<div id="ar" aria-hidden="true">${[-50,-20,-10,-5,5,10,20,50].map(c => `<i style="left:${50+sitio(c)*50}%"${Math.abs(c) > 10 ? ' class="g"' : ''}></i>`).join('')}<b></b><span id="am"></span></div><p class="afl" aria-hidden="true"><span></span><span></span></p>
<div class="afn"><p id="an"></p><p id="ad"></p></div><p id="ah"></p><p id="av" role="status" class="oculto"></p>
<div id="cu"><svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true"></svg><div id="ss" role="group" aria-label="Cuerdas"></div></div></section>
<div id="sh"></div>`;
$('af-ins').innerHTML = Object.keys(T).map(k => `<button data-ins="${k}">${k}</button>`).join('');
const strings = () => T[o.i][o.t], una = (n, a, b) => n+' '+(n === 1 ? a : b);
function draw() {
  const s = strings(); document.querySelectorAll('[data-ins]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ins === o.i)); $('af-t').innerHTML = Object.keys(T[o.i]).map(k => `<button data-t="${k}" aria-pressed="${k === o.t}">${k}</button>`).join(''); $('af-th').hidden = $('af-t').hidden = !s.length; $('af-a').textContent = o.a+' Hz';
  $('ai').innerHTML = `${o.i}<small>${s.length ? o.t : 'Cualquier nota'}${o.a === 440 ? '' : ', '+o.a+' Hz'}</small>`; $('ap').setAttribute('aria-label', `${o.i}, ${o.t}. Cambiar instrumento o afinación`);
  const [x, y] = s.length ? ['Floja','Tensa'] : ['Baja','Alta'], l = $('af').querySelectorAll('.afl span'); l[0].textContent = x; l[1].textContent = y;
  $('cu').hidden = !s.length; $('cu').style.setProperty('--n', s.length || 1); const lo = Math.min(...s), hi = Math.max(...s);
  $('cu').querySelector('svg').innerHTML = s.map((m, i) => `<path data-c="${i}" d="${onda(i, 0)}" vector-effect="non-scaling-stroke" stroke-width="${(1.6+3.2*(hi-m)/(hi-lo || 1)).toFixed(1)}"/>`).join('');
  $('ss').innerHTML = s.map((m, i) => `<button data-n="${i}" aria-pressed="${sel === i}" class="${done.has(i) ? 'd' : ''}" aria-label="${nm(m)}, ${s.length-i}ª cuerda${done.has(i) ? ', afinada' : ''}">${nm(m)}${done.has(i) ? Ico('ok') : `<small>${s.length-i}ª</small>`}</button>`).join('');
  $('sh').innerHTML = !s.length ? '<p class="soft">Reconoce la nota más cercana, de cualquier instrumento o de la voz.</p>' : sel != null ? `<button id="sa">${Ico('again')}Detectar la cuerda sola</button>` : `<p class="soft">${done.size === s.length ? 'Todas afinadas. Repasa la primera: al tensar unas, otras se aflojan.' : 'Toca una nota de abajo para oírla y afinar solo esa cuerda.'}</p>`;
  oido = Tono.sigue(s, o.a, sel); marca(cual);
}
const onda = (i, a) => { const x = (i+.5)*100/(strings().length || 1); return `M${x} 0C${x+a} 33 ${x+a} 67 ${x} 100`; };
function marca(i) { for (const e of $('af').querySelectorAll('[data-c],[data-n]')) e.classList.toggle('on', i != null && +(e.dataset.c ?? e.dataset.n) === i); }
const save = () => { Datos.set('afinador', o); sel = null; cual = null; done.clear(); limpia(); draw(); };
$('af-ins').onclick = e => { const k = e.target.closest('[data-ins]')?.dataset.ins; if (k) { o.i = k; o.t = Object.keys(T[k])[0]; save(); } }; $('af-t').onclick = e => { const k = e.target.closest('[data-t]')?.dataset.t; if (k) { o.t = k; save(); } };
for (const [b, d] of [['af-menos',-1],['af-mas',1]]) $(b).onclick = () => { o.a = Math.max(415, Math.min(466, o.a+d)); save(); }; $('p-af').addEventListener('click', e => { if (e.target.closest('a')) $('p-af').close(); });
$('ss').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const i = +b.dataset.n; sel = i; cual = i; desde = fuera = 0; limpia(); draw(); $('ss').children[i].focus({ preventScroll:true }); const m = strings()[i]; mute = Date.now()+2300; Sonido.play([[0, [m+12*Math.log2(o.a/440)], 2.2]], 'guitarra'); $('an').textContent = nm(m); $('ad').textContent = `${strings().length-i}ª cuerda`; $('ah').textContent = mic ? 'Escúchala y luego toca la tuya' : 'Así tiene que sonar'; };
$('sh').onclick = e => { if (e.target.closest('#sa')) { sel = null; cual = null; limpia(); draw(); } };
// Aspecto del panel: sin lectura, con lectura, última lectura (la cuerda ya no suena) y afinada
function limpia() { meta = null; ok = false; $('af').classList.remove('v','ok','ida'); $('an').textContent = ''; $('ad').textContent = ''; $('ah').textContent = mic ? 'Toca una cuerda'.replace('cuerda', strings().length ? 'cuerda' : 'nota') : strings().length ? 'Pulsa Afinar y toca una cuerda' : 'Pulsa Afinar y toca una nota'; marca(null); }
function show(r) {
  const t = Date.now(), c = r.c, n = Math.round(Math.abs(c)), s = strings(); if (r.i !== cual || !$('af').classList.contains('v')) { cual = r.i; desde = fuera = 0; marca(cual); } const antes = ok; ok = r.ok; if (ok && !antes) navigator.vibrate?.(25);
  meta = c; $('af').classList.add('v'); $('af').classList.toggle('ok', ok); $('af').classList.toggle('ida', !r.viva); $('an').textContent = nm(r.t); $('ad').textContent = (r.i != null ? s.length-r.i+'ª cuerda, ' : '')+(o.a*2**((r.t+c/100-69)/12)).toFixed(1).replace('.', ',')+' Hz';
  const am = ok ? 'ok' : (c < 0 ? '−' : '+')+Math.min(99, n); if (am !== $('am').dataset.v) { $('am').dataset.v = am; $('am').innerHTML = ok ? Ico('ok') : am; }
  const h = ok ? (s.length ? 'Afinada' : 'Afinado') : Math.abs(c) > 60 && s.length ? `Suena ${nm(Math.round(r.m))}. ${c < 0 ? 'Aprieta' : 'Afloja'} hasta ${nm(r.t)}` : r.viva && Math.abs(c) <= 4 ? 'Casi, deja que suene' : s.length ? (n > 20 ? (c < 0 ? 'Aprieta' : 'Afloja') : (c < 0 ? 'Aprieta un poco' : 'Afloja un poco')) : c < 0 ? 'Un poco baja' : 'Un poco alta'; if ($('ah').textContent !== h) $('ah').textContent = h;
  if (r.viva) { if (ok) { desde ||= t; fuera = 0; } else { desde = 0; if (Math.abs(c) > 8) fuera ||= t; else fuera = 0; } if (r.i != null) { if (desde && t-desde > 600 && !done.has(r.i)) { done.add(r.i); pinta(); } if (fuera && t-fuera > 1200 && done.has(r.i)) { done.delete(r.i); pinta(); } } } else desde = fuera = 0;
  const v = nm(r.t)+'. '+h; if (t-dicho > 1500 && v !== $('av').textContent) { dicho = t; $('av').textContent = v; }
}
function pinta() { const g = oido; draw(); oido = g; } // repinta las cuerdas sin perder lo que estaba oyendo
function anima() { // el marcador y la cuerda se mueven a cada fotograma, no a cada lectura
  if (!mic) return; raf = requestAnimationFrame(anima); if (meta != null) { const d = ok ? meta/90 : sitio(meta); /* afinada: dentro del hueco */ pos += (d-pos)*(quieto.matches ? 1 : .22); $('am').style.left = 50+pos*50+'%'; } else pos = 0;
  const p = cual != null && $('cu').querySelector(`[data-c="${cual}"]`); if (p) p.setAttribute('d', onda(cual, quieto.matches || !$('af').classList.contains('v') || $('af').classList.contains('ida') ? 0 : Math.cos(performance.now()/14)*Math.min(4, nivel*60)));
}
const boton = on => { $('ago').innerHTML = on ? Ico('x')+'<span class="oculto">Parar</span>' : Ico('mic')+'Afinar'; $('af').classList.toggle('on', on); $('as').hidden = !on; };
$('ago').onclick = async () => {
  if (mic) return stop(); let h; const my = ++pide; try { h = await Sonido.mic(); if (my !== pide) return h.close(); } catch (e) { if (my === pide) { Aviso(Sonido.micError(e)); $('ah').textContent = strings().length ? 'Sin micro, afina de oído con las notas de abajo' : 'Hace falta el micro para afinar'; } return; }
  const a = h.ac, src = a.createMediaStreamSource(h.st), an = a.createAnalyser(), x = new Float32Array(an.fftSize = a.sampleRate > 50000 ? 16384 : 8192); src.connect(an); mic = { h, src }; h.st.getTracks()[0].onended = () => { if (mic) { stop(); Aviso('Se ha cortado el micrófono. Pulsa Afinar para seguir.'); } }; navigator.wakeLock?.request('screen').then(w => mic ? wake = w : w.release()).catch(() => {});
  let mudo = 0; const pts = $('as').querySelectorAll('i'), txt = $('as').querySelector('span'); txt.textContent = 'Te escucho'; oido = Tono.sigue(strings(), o.a, sel); boton(true); limpia(); marca(sel); raf = requestAnimationFrame(anima);
  timer = setInterval(() => {
    if (a.state !== 'running') return void a.resume().catch(() => {}); an.getFloatTimeDomainData(x); let e = 0; for (let i = x.length-2048; i < x.length; i++) e += x[i]*x[i]; nivel = Math.sqrt(e/2048);
    const db = nivel > 0 ? Math.round((20*Math.log10(nivel)+66)/9) : 0; pts.forEach((p, i) => p.classList.toggle('on', i < db)); mudo = nivel < 1e-6 ? mudo+1 : 0; if (mudo === 40) txt.textContent = 'El micro no da sonido. Para y vuelve a empezar'; else if (!mudo && txt.textContent !== 'Te escucho') txt.textContent = 'Te escucho';
    if (Date.now() < mute) return; const r = oido.lee(x, a.sampleRate, performance.now()); if (r) show(r); else if ($('af').classList.contains('v')) { limpia(); cual = sel; marca(sel); } }, 50);
};
function stop() { pide++; if (!mic) return; clearInterval(timer); cancelAnimationFrame(raf); mic.src.disconnect(); mic.h.close(); mic = null; desde = fuera = 0; cual = sel; wake?.release().catch(() => {}); wake = null; boton(false); limpia(); draw(); }
boton(false); limpia(); draw(); return { stop, draw };
})();
