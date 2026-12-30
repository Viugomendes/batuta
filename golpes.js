// Oye cuándo se toca: el mismo archivo filtra el micrófono (AudioWorklet), mide en la página y se prueba en Node.
// Los rasgueos y las palmas tienen mucho agudo; el clic del metrónomo que suena mientras escucha es grave y suave, así que se separan por frecuencia.
const Golpes = (() => {
const B = 128, CLIC = 440, SUBE = .01; // muestras por bloque y tono del clic, y lo que tarda ese clic en llegar a un cuarto de su fuerza
const biquad = (b0, b1, b2, a0, a1, a2) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; return x => { const y = b0*x+b1*x1+b2*x2-a1*y1-a2*y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
const alto = (f, sr, q) => { const w = 2*Math.PI*f/sr, c = Math.cos(w), a = Math.sin(w)/(2*q); return biquad((1+c)/2, -1-c, (1+c)/2, 1+a, -2*c, 1-a); };
const banda = (f, sr, q) => { const w = 2*Math.PI*f/sr, c = Math.cos(w), a = Math.sin(w)/(2*q); return biquad(a, 0, -a, 1+a, -2*c, 1-a); };
// Devuelve [energía aguda, energía en el tono del clic] de cada bloque
function filtro(sr) { const h1 = alto(3000, sr, .54), h2 = alto(3000, sr, 1.31), c1 = banda(CLIC, sr, 4); return x => { let h = 0, c = 0; for (let i = 0; i < x.length; i++) { const a = h2(h1(x[i])), b = c1(x[i]); h += a*a; c += b*b; } return [Math.sqrt(h/x.length), Math.sqrt(c/x.length)]; }; }

const mediana = l => { const s = [...l].sort((a, b) => a-b); return s.length ? s[s.length>>1] : 0; };
// h: energía por bloque; dt: segundos por bloque; eco: { t: cuándo llega cada clic, n: lo que se cuela de él }. Devuelve los ataques como [segundo, fuerza]
function ataques(h, dt, { eco = null, junto = .07 } = {}) {
  const n = h.length, min = Math.max(2e-4, mediana(Array.from(h).filter((_, i) => i%4 === 0))*2), out = []; let ult = -1e9;
  for (let i = 4; i < n; i++) { if (h[i] < min || i*dt-ult < junto) continue; let m = 0, k = 0; for (let j = Math.max(0, i-14); j < i-2; j++) { m += h[j]; k++; } if (h[i] < 1.9*(m/Math.max(1, k))) continue;
    let p = i; const z = Math.min(n-1, i+Math.ceil(.03/dt)); for (let j = i; j <= z; j++) if (h[j] > h[p]) p = j; let q = i; while (q < p && h[q] < h[p]*.25) q++; if (eco && h[p] < eco.n*1.6 && eco.t.some(t => q*dt > t-.02 && q*dt < t+.07)) continue; out.push([q*dt, h[p]]); ult = q*dt; }
  const f = mediana(out.map(o => o[1])); return out.filter(o => o[1] > f*.08);
}
// Cuánto tarda el clic en salir por el altavoz y volver por el micro. null si no se oye (por ejemplo, con auriculares)
function retardo(c, dt, clics) {
  const at = t => Math.round(t/dt), med = (a, b) => { let s = 0, k = 0; for (let i = Math.max(0, a); i < b && i < c.length; i++) { s += c[i]; k++; } return k ? s/k : 0; }; let mejor = 0, L = 0;
  for (let l = 0; l < .4; l += dt) { let s = 0; for (const t of clics) s += Math.max(0, med(at(t+l), at(t+l+.03))-med(at(t+l-.03), at(t+l-.004))); if (s > mejor) { mejor = s; L = l; } }
  const lag = []; for (const t of clics) { const a = at(t+L-.025), b = at(t+L+.04), antes = med(at(t+L-.06), at(t+L-.02)); let p = 0; for (let i = Math.max(0, a); i < b && i < c.length; i++) p = Math.max(p, c[i]); if (p < 2e-4 || p < antes*3) continue; for (let i = Math.max(0, a); i < b; i++) if (c[i] >= p*.25) { lag.push(i*dt-t); break; } }
  if (lag.length < Math.max(2, clics.length*.6)) return null; const m = mediana(lag); return lag.filter(x => Math.abs(x-m) < .015).length >= lag.length*.6 ? m-SUBE : null;
}
// esp: [{ t, k }] momentos esperados; oido: segundos en que se ha tocado; paso: segundos entre casillas; lat: retardo, o null si no se conoce
function juzga(esp, oido, paso, lat = 0) {
  const tol = Math.max(.035, Math.min(.06, paso*.2)), lejos = Math.min(.16, paso*.48);
  const casa = d => { const l = [], u = new Set(); esp.forEach((e, i) => oido.forEach((o, j) => { const x = o-d-e.t; if (Math.abs(x) <= lejos) l.push([Math.abs(x), i, j, x]); })); const r = esp.map(e => ({ k:e.k, d:null })); l.sort((a, b) => a[0]-b[0]); for (const [, i, j, x] of l) if (r[i].d === null && !u.has(j)) { r[i].d = x; u.add(j); } return { r, u }; };
  let d = lat; if (lat === null) { let mejor = -1; d = 0; for (let x = -.05; x <= .3; x += .01) { const { r } = casa(x), v = r.reduce((s, a) => s+(a.d === null ? 0 : 1-Math.abs(a.d)/lejos), 0); if (v > mejor+1e-6) { mejor = v; d = x; } } d += mediana(casa(d).r.filter(a => a.d !== null).map(a => a.d)); }
  const { r, u } = casa(d); for (const a of r) a.v = a.d === null ? 'falta' : a.d < -tol ? 'antes' : a.d > tol ? 'tarde' : 'bien';
  const a0 = esp[0].t-paso/2, a1 = esp.at(-1).t+paso/2, sobra = oido.filter((o, j) => !u.has(j) && o-d > a0 && o-d < a1).length, dados = r.filter(a => a.d !== null), bien = r.filter(a => a.v === 'bien').length;
  const K = {}; for (const a of r) (K[a.k] ||= []).push(a); const por = {}; for (const k in K) { const n = K[k].length, c = v => K[k].filter(a => a.v === v).length; por[k] = c('bien')*2 > n ? 'bien' : ['falta','antes','tarde'].sort((x, y) => c(y)-c(x))[0]; }
  return { pct:Math.round(100*bien/(r.length+sobra*.5)), sesgo:mediana(dados.map(a => a.d)), oidos:dados.length, total:r.length, sobra, por, r, exacto:lat !== null };
}
// Un clic dura 60 ms y entra y sale poco a poco, para no tener agudos
const onda = sr => Float32Array.from({ length:Math.round(sr*.06) }, (_, i) => Math.sin(2*Math.PI*CLIC*i/sr)*Math.sin(Math.PI*i/(sr*.06))**2);
return { B, CLIC, onda, filtro, ataques, retardo, juzga, mediana };
})();
if (typeof registerProcessor === 'function') registerProcessor('golpes', class extends AudioWorkletProcessor {
  constructor() { super(); this.f = Golpes.filtro(sampleRate); this.h = []; this.c = []; this.t = 0; }
  process([e]) { if (!this.h.length) this.t = currentTime; const [h, c] = e[0] ? this.f(e[0]) : [0, 0]; this.h.push(h); this.c.push(c); if (this.h.length === 16) { this.port.postMessage([this.t, this.h, this.c]); this.h = []; this.c = []; } return true; }
});
if (typeof module === 'object') module.exports = Golpes;
