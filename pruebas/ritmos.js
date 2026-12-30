// node pruebas/ritmos.js: las lecciones cuadran y el corrector distingue ir a tiempo, adelantarse, atrasarse y saltarse golpes
const G = require('../golpes.js'), L = require('../lecciones.js'); let mal = 0; const ve = (n, ok, x = '') => { if (!ok) mal++; console.log(ok ? 'bien' : 'MAL ', n, x); };
const RAS = /^([DdUuxgG-]|d[ami]|ui)$/, DED = /^(-|[pq]?i?m?a?)$/, ids = new Set();
for (const l of L.todas) { const P = L.casillas(l.p), pr = L.acordes(l), tot = pr.reduce((s, a) => s+a[1], 0), e = [];
  if (ids.has(l.id)) e.push('repetida'); ids.add(l.id); if (P.length%(l.c*l.s)) e.push('el patrón no llena el compás'); if (tot%(P.length/l.s)) e.push('los acordes no cuadran con el patrón'); if (P.some(c => !(l.ded ? DED : RAS).test(c))) e.push('casilla rara');
  if (!l.ded && l.s > 1 && l.id !== 'rasgueado') P.forEach((c, i) => { if (/[Dd]/.test(c) && i%2 || /[Uu]/.test(c) && !(i%2)) e.push('dirección en '+i); }); if (!L.palmas(l).length) e.push('nada que palmear'); if (!(l.bpm < l.max)) e.push('velocidad');
  for (const [k] of pr) { const a = L.postura(k); if (a.f.length !== 6 || a.f.some(Number.isNaN)) e.push('postura '+k); if (l.ded && l.p.includes('q') && !a.q) e.push('sin otro bajo '+k); } ve('lección '+l.id, !e.length, e.join(', ')); }
const ac = id => L.palmas(L.todas.find(l => l.id === id)).map(i => +L.cuenta(L.todas.find(l => l.id === id), i)); ve('soleá acentúa 3 6 8 10 12', ac('solea').join() === '3,6,8,10,12'); ve('alegrías igual', ac('alegrias').join() === '3,6,8,10,12'); ve('bulerías acentúa 12 3 6 8 10', ac('bulerias').join() === '12,3,6,8,10'); ve('fandangos 3 y 5', ac('fandangos').join() === '3,5');

// Juez
const esp = Array.from({ length:16 }, (_, i) => ({ t:2+i*.5, k:i%8 })), ti = (d, r = 0) => esp.map((e, i) => e.t+.12+d+(i%2 ? r : -r)); let j;
j = G.juzga(esp, ti(0), .25, .12); ve('a tiempo', j.pct === 100 && Math.abs(j.sesgo) < .001); j = G.juzga(esp, ti(.08), .25, .12); ve('tarde', j.pct === 0 && j.sesgo > .07 && j.r.every(a => a.v === 'tarde')); j = G.juzga(esp, ti(-.08), .25, .12); ve('antes', j.r.every(a => a.v === 'antes'));
j = G.juzga(esp, ti(0).filter((_, i) => i%8 !== 3), .25, .12); ve('falta uno', j.por[3] === 'falta' && j.por[2] === 'bien' && j.pct === 88, j.pct); j = G.juzga(esp, [...ti(0), 2.37, 4.37], .25, .12); ve('sobran dos', j.sobra === 2 && j.pct < 100); j = G.juzga(esp, ti(.04, .01), .25, null); ve('sin saber el retardo, solo regularidad', j.pct === 100 && !j.exacto); j = G.juzga(esp, [], .25, null); ve('silencio', j.pct === 0 && j.oidos === 0);

// Micrófono simulado: rasgueos con cuerdas que siguen sonando, clic que se cuela con distorsión y ruido de fondo
const hechas = {}; const hecha = (k, n, f) => hechas[k] ||= Float32Array.from({ length:n }, (_, i) => f(i)); // cada onda se calcula una vez
function micro({ sr = 48000, lat = .11, desvio = 0, clic = .05, ruido = .002, fuerza = .25 }) { const x = new Float32Array(sr*10), clics = [.5,1,1.5,2]; for (let i = 0; i < x.length; i++) x[i] = (Math.random()-.5)*ruido;
  const pon = (t, w, g) => { const a = Math.round(t*sr); for (let i = 0; i < w.length && a+i < x.length; i++) x[a+i] += w[i]*g; }, on = G.onda(sr), sucio = hecha('c'+sr, on.length, i => Math.tanh(1.6*on[i])); for (let t = .5; t < 9.5; t += .5) pon(t+lat, sucio, clic);
  const cu = [110,165,220,277].map(f => hecha(f+'-'+sr, sr*1.5, i => { const s = i/sr; let y = 0; for (let h = 1; h < 24; h++) y += Math.sin(2*Math.PI*f*h*s)*Math.exp(-(1.2+h*1.1)*s)/h; return .3*(y*Math.min(1, s/.001)+(s < .006 ? (Math.random()-.5)*.8 : 0)); }));
  const e = Array.from({ length:26 }, (_, i) => i).filter(i => i%8 !== 4).map(i => ({ t:2.5+i*.25, k:i%8 })); for (const { t, k } of e) cu.forEach((w, c) => pon(t+lat+desvio+c*.012, w, fuerza*(k%2 ? .5 : 1)));
  const f = G.filtro(sr), h = [], c = []; for (let i = 0; i+G.B <= x.length; i += G.B) { const [a, b] = f(x.subarray(i, i+G.B)); h.push(a); c.push(b); } return { h, c, dt:G.B/sr, clics, e }; }
for (const sr of [44100, 48000]) for (const [n, o, v] of [['a tiempo', {}, 'bien'], ['tarde', { desvio:.08 }, 'tarde'], ['antes', { desvio:-.08 }, 'antes'], ['flojo y con ruido', { fuerza:.08, ruido:.004 }, 'bien'], ['clic fuerte', { clic:.3 }, 'bien']]) {
  const m = micro({ sr, ...o }), lat = G.retardo(m.c, m.dt, m.clics), fuga = G.mediana(m.clics.map(t => Math.max(...m.h.slice(Math.round((t+lat-.02)/m.dt), Math.round((t+lat+.08)/m.dt))))), a = G.ataques(m.h, m.dt, { eco:{ t:Array.from({ length:18 }, (_, i) => .5+i*.5+lat), n:fuga } }).map(q => q[0]).filter(t => t > 2.3), j = G.juzga(m.e, a, .25, lat);
  ve(`micro ${sr} ${n}`, Math.abs(lat-.11) < .012 && j.r.filter(r => r.v === v).length >= m.e.length*.9 && j.sobra <= 1, `retardo ${lat?.toFixed(3)}, ${j.oidos}/${j.total}, sobran ${j.sobra}, sesgo ${(j.sesgo*1000).toFixed(0)} ms`); }
{ const m = micro({ clic:0 }); ve('con auriculares no hay retardo', G.retardo(m.c, m.dt, m.clics) === null); }
process.exitCode = mal ? 1 : 0; console.log(mal ? mal+' mal' : 'Ritmos: todo bien');
