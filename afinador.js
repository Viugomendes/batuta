// Apartado Afinador: guitarra, bajo, ukelele y cromático
const Afinador = (() => {
const $ = i => document.getElementById(i), ES = ['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'], EN = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const bem = x => x.replace('Do#','Reb').replace('Re#','Mib').replace('Fa#','Solb').replace('Sol#','Lab').replace('La#','Sib').replace('C#','Db').replace('D#','Eb').replace('F#','Gb').replace('G#','Ab').replace('A#','Bb');
const nm = m => { const n = (Datos.get('opt', {}).nota === 'en' ? EN : ES)[((m%12)+12)%12]; return /abajo/.test(o.t) ? bem(n) : n; };
const T = { Guitarra: { 'Estándar':[40,45,50,55,59,64], 'Medio tono abajo':[39,44,49,54,58,63], 'Un tono abajo':[38,43,48,53,57,62], 'Drop D':[38,45,50,55,59,64], 'DADGAD':[38,45,50,55,57,62], 'Sol abierto':[38,43,50,55,59,62], '7 cuerdas':[35,40,45,50,55,59,64] },
  Bajo: { '4 cuerdas':[28,33,38,43], '5 cuerdas':[23,28,33,38,43], '6 cuerdas':[23,28,33,38,43,48], 'Drop D':[26,33,38,43], 'Medio tono abajo':[27,32,37,42] },
  Ukelele: { 'Estándar (Sol agudo)':[67,60,64,69], 'Sol grave':[55,60,64,69], 'Barítono':[50,55,59,64], 'Un tono arriba':[69,62,66,71] }, 'Cromático': { 'Cualquier nota':[] } };
let o = Object.assign({ i:'Guitarra', t:'Estándar', a:440 }, Datos.get('afinador', {})); if (!T[o.i]?.[o.t]) o = { i:'Guitarra', t:'Estándar', a:440 };
let sel = null, mic = null, timer, hist = [], nace = 0, desde = 0, fuera = 0, dicho = 0, cual = null, ok = false, wake = null, done = new Set();
const arco = (a, b, r = 122) => { const p = d => { const t = (d-90)*Math.PI/180; return (150+r*Math.cos(t)).toFixed(1)+' '+(150+r*Math.sin(t)).toFixed(1); }; return `M${p(a)}A${r} ${r} 0 0 1 ${p(b)}`; }, GR = 1.6; // grados por centésima
$('s-afinador').innerHTML = `<h1>Afinador</h1><div class="ins" role="group" aria-label="Instrumento" style="margin-top:14px">${Object.keys(T).map(k => `<button data-ins="${k}">${k}</button>`).join('')}</div>
<section id="af"><svg class="arc" viewBox="0 0 300 172" fill="none" aria-hidden="true"><path class="pista" d="${arco(-80,80)}" stroke-width="26" stroke-linecap="round"/><path class="zona" d="${arco(-4*GR,4*GR)}" stroke-width="26"/>${[-50,-40,-30,-20,-10,10,20,30,40,50].map(c => `<path d="M150 ${c%50 ? 46 : 42}V52" stroke="currentColor" stroke-width="3" stroke-linecap="round" transform="rotate(${c*GR} 150 150)" opacity=".55"/>`).join('')}<g class="aguja"><path d="M150 100L150 20" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><circle cx="150" cy="28" r="15" fill="#FFC53D" stroke="#2B1A45" stroke-width="4"/></g><text x="22" y="170" fill="currentColor" font-size="14" font-weight="700" text-anchor="middle">Baja</text><text x="278" y="170" fill="currentColor" font-size="14" font-weight="700" text-anchor="middle">Alta</text></svg><p id="an">–</p><p id="ah">Pulsa y toca una cuerda</p><p id="av" role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></p><button id="ago" class="go"></button></section>
<div id="ss"></div><p class="soft" id="sh" style="text-align:center;max-width:52ch;margin:auto"></p>
<div class="card row" style="margin-top:20px;gap:16px;justify-content:center"><label class="f"><span>Afinación</span><select id="at"></select></label><div class="f"><span>La de referencia</span><div class="step"><button id="a-" aria-label="Bajar referencia">−</button><output id="ar"></output><button id="a+" aria-label="Subir referencia">+</button></div></div></div>
<p style="text-align:center;margin-top:18px"><a href="#oido" style="font-weight:700;display:inline-block;padding:12px">Aprende a afinar de oído</a></p>`;
const strings = () => T[o.i][o.t];
function draw() {
  document.querySelectorAll('[data-ins]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ins === o.i)); $('ss').className = 'n'+strings().length; $('at').innerHTML = Object.keys(T[o.i]).map(k => `<option>${k}</option>`).join(''); $('at').value = o.t; $('ar').textContent = o.a+' Hz'; $('ar').style.minWidth = '66px'; const s = strings();
  $('ss').innerHTML = s.map((m, i) => `<button data-n="${i}" aria-pressed="${sel === i}" class="${done.has(i) ? 'd' : ''}">${nm(m)}<small>${s.length-i}ª</small></button>`).join(''); $('sh').textContent = s.length ? 'Toca una cuerda para oírla y fijarla; otra vez, para que la detecte sola. Las afinadas se ponen verdes.' : 'Detecta la nota más cercana, para cualquier instrumento o para la voz.';
}
const save = () => { Datos.set('afinador', o); sel = null; done.clear(); draw(); };
for (const b of document.querySelectorAll('[data-ins]')) b.onclick = () => { o.i = b.dataset.ins; o.t = Object.keys(T[o.i])[0]; save(); }; $('at').onchange = e => { o.t = e.target.value; save(); };
for (const [b, d] of [['a-',-1],['a+',1]]) $(b).onclick = () => { o.a = Math.max(415, Math.min(466, o.a+d)); save(); };
$('ss').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const i = +b.dataset.n; sel = sel === i ? null : i; draw(); if (sel != null) { const m = strings()[i]+12*Math.log2(o.a/440); mute = Date.now()+2300; Sonido.play([[0, [m], 2.2]], 'guitarra'); } };
let mute = 0, pide = 0;
// Lectura -> cuerda y desviación en centésimas
function read(f) { const m = 69+12*Math.log2(f/o.a), s = strings(); let i = sel, t; if (!s.length) t = Math.round(m); else { if (i == null) i = s.reduce((b, x, j) => Math.abs(x-m) < Math.abs(s[b]-m) ? j : b, 0); t = s[i]; } return { i, t, c:(m-t)*100, near:Math.round(m) }; }
const aguja = c => { $('af').classList.toggle('v', c != null); $('af').querySelector('.aguja').style.transform = `rotate(${Math.max(-50, Math.min(50, c || 0))*GR}deg)`; }, boton = on => { $('ago').innerHTML = Ico(on ? 'x' : 'mic')+(on ? 'Parar' : 'Afinar'); };
function show(f) {
  const r = read(f); if (strings().length) { const k = Math.round(r.c/1200); if (k && Math.abs(r.c-1200*k) < 150) r.c -= 1200*k; } // un armónico suena una octava arriba: es la misma cuerda
  const c = r.c, t = Date.now(), lim = t-nace > 500; if (r.i !== cual) { cual = r.i; desde = fuera = 0; ok = false; } ok = lim && Math.abs(c) <= (ok ? 6 : 4); // el ataque suena alto: medio segundo de margen
  $('an').textContent = nm(r.t); aguja(c); $('af').classList.toggle('ok', ok);
  $('ah').innerHTML = ok ? Ico('ok')+'Afinada' : Math.abs(c) > 60 ? `Suena ${nm(r.near)}: ${c < 0 ? 'aprieta' : 'afloja'} hasta ${nm(r.t)}` : !lim && Math.abs(c) <= 4 ? 'Casi, deja que suene' : `${c < 0 ? 'Aprieta' : 'Afloja'}, ${Math.round(Math.abs(c))} ${Math.round(Math.abs(c)) === 1 ? 'centésima' : 'centésimas'}`;
  if (ok) { desde ||= t; fuera = 0; } else { desde = 0; if (lim && Math.abs(c) > 8) fuera ||= t; }
  if (r.i != null) { if (desde && t-desde > 1000 && !done.has(r.i)) { done.add(r.i); draw(); } if (fuera && t-fuera > 1000 && done.has(r.i)) { done.delete(r.i); draw(); } }
  const v = nm(r.t)+'. '+$('ah').textContent; if (t-dicho > 1500 && v !== $('av').textContent) { dicho = t; $('av').textContent = v; }
}
$('ago').onclick = async () => {
  if (mic) return stop(); let h; const my = ++pide; try { h = await Sonido.mic(); if (my !== pide) return h.close(); } catch (e) { if (my === pide) { Aviso(Sonido.micError(e)); $('ah').textContent = 'Sin micro, afina de oído con las cuerdas de abajo'; } return; }
  const a = h.ac, src = a.createMediaStreamSource(h.st), an = a.createAnalyser(), x = new Float32Array(an.fftSize = 8192); src.connect(an); mic = { h, src }; hist = []; h.st.getTracks()[0].onended = () => { if (mic) { stop(); Aviso('Se ha cortado el micrófono. Pulsa Afinar para seguir.'); } }; navigator.wakeLock?.request('screen').then(w => mic ? wake = w : w.release()).catch(() => {}); let quiet = 0; boton(true); $('ah').textContent = 'Toca una cuerda';
  timer = setInterval(() => { if (Date.now() < mute) return; if (a.state !== 'running') return void a.resume().catch(() => {}); an.getFloatTimeDomainData(x); const s = strings(), p = pitch(x, a.sampleRate, 27, 1100, s.length ? o.a*2**((Math.min(...s)-6-69)/12) : 27); if (!p) { if (++quiet === 12) { hist = []; desde = fuera = 0; ok = false; aguja(null); $('af').classList.remove('ok'); } return; } quiet = 0;
    if (hist.length && Math.abs(1200*Math.log2(p.f/hist.at(-1))) > 80) hist = []; if (!hist.length) nace = Date.now(); hist.push(p.f); if (hist.length > 5) hist.shift(); if (hist.length < 2) return; show([...hist].sort((a, b) => a-b)[hist.length>>1]); }, 75);
};
function stop() { pide++; if (!mic) return; clearInterval(timer); mic.src.disconnect(); mic.h.close(); mic = null; desde = fuera = 0; ok = false; wake?.release().catch(() => {}); wake = null; boton(false); $('ah').textContent = 'Pulsa y toca una cuerda'; $('an').textContent = '–'; $('af').classList.remove('ok'); aguja(null); }
draw(); boton(false); return { stop, read, draw };
})();
