// Afinador: cuerdas simuladas con ruido, una cuerda que cambia y ruido solo. node pruebas/afinador.js
const T = require('../tono.js'), W = 8192; let mal = 0; const ve = (n, ok, x = '') => { if (!ok) mal++; console.log(ok ? 'bien' : 'MAL ', n, x); };
const cuerda = (m, c, sr, s, ruido, nivel = .05) => { const f = 440*2**((m+c/100-69)/12), x = new Float32Array(sr*s); for (let i = 0; i < x.length; i++) { let v = 0; for (let h = 1; h < 9; h++) v += (m < 45 && h === 1 ? .25 : 1)*Math.sin(2*Math.PI*f*h*i/sr+h)*Math.exp(-h*i/sr*.5)/h; x[i] = v*nivel+(Math.random()-.5)*ruido; } return x; };
const G = [40,45,50,55,59,64], B = [23,28,33,38,43], U = [67,60,64,69], sigue = (g, x, sr, t0 = 0) => { const r = []; for (let p = W; p <= x.length; p += sr*.05|0) r.push(g.lee(x.subarray(p-W, p), sr, t0+p/sr*1000)); return r; };
for (const sr of [44100, 48000]) for (const [n, S] of [['guitarra', G], ['bajo', B], ['ukelele', U]]) for (const [q, nivel, ruido] of [['limpio', .1, .001], ['flojo y con ruido', .008, .004]]) { let peor = 0, no = 0; for (const [i, m] of S.entries()) for (const c of [-40, -4, 0, 15]) { const r = sigue(T.sigue(S), cuerda(m, c, sr, 1.5, ruido, nivel), sr).at(-1); if (!r || r.i !== i) no++; else peor = Math.max(peor, Math.abs(r.c-c)); } ve(`${n} ${sr} ${q}`, !no && peor < 3, `peor ${peor.toFixed(2)} centésimas, sin acertar ${no}`); }
{ const sr = 48000, g = T.sigue(G), a = sigue(g, cuerda(45, 0, sr, 1.5, .001), sr).at(-1), b = sigue(g, cuerda(50, 12, sr, 1.5, .001, .15), sr, 1500).at(-1); ve('pasa de La a Re', a.i === 1 && a.ok && b.i === 2 && !b.ok && Math.abs(b.c-12) < 2); }
ve('armónico del traste 12', sigue(T.sigue(G), cuerda(52, 3, 48000, 1, .001), 48000).at(-1).i === 0);
ve('cuerda fijada muy floja', (r => r.i === 2 && r.c < -250)(sigue(T.sigue(G, 440, 2), cuerda(47, 0, 48000, 1, .001), 48000).at(-1)));
ve('La a 432', Math.abs(sigue(T.sigue([], 432), cuerda(69, 1200*Math.log2(432/440), 48000, 1, .001), 48000).at(-1).c) < 1);
ve('ruido solo no da nota', sigue(T.sigue(G), new Float32Array(48000*3).map(() => (Math.random()-.5)*.05), 48000).every(r => !r));
process.exitCode = mal ? 1 : 0;
