// Motor de detección de acordes. Funciona en la página, en un Worker y en Node.
const Q = { // calidad: [intervalos, penalización al detectar (null = no se detecta en audio)]
  '': [[0,4,7],0], m: [[0,3,7],0], '7': [[0,4,7,10],.06], maj7: [[0,4,7,11],.07], m7: [[0,3,7,10],.06],
  sus4: [[0,5,7],.05], sus2: [[0,2,7],.07], dim: [[0,3,6],.05], aug: [[0,4,8],.08], m7b5: [[0,3,6,10],null], dim7: [[0,3,6,9],null],
  '6': [[0,4,7,9],null], m6: [[0,3,7,9],null], add9: [[0,2,4,7],null], '9': [[0,2,4,7,10],null], '5': [[0,7],null],
  '7sus4':[[0,5,7,10],null],m9:[[0,2,3,7,10],null],maj9:[[0,2,4,7,11],null], '69':[[0,2,4,7,9],null],mmaj7:[[0,3,7,11],null], '7b9':[[0,1,4,7,10],null], '7#9':[[0,3,4,7,10],null],aug7:[[0,4,8,10],null], '13':[[0,2,4,7,9,10],null],m11:[[0,2,3,5,7,10],null], '11':[[0,2,4,5,7,10],null]
};
const SR = 11025, N = 4096, HOP = 512;

function makeFFT(n) {
  const cos = new Float64Array(n/2), sin = new Float64Array(n/2), rev = new Uint32Array(n), bits = Math.log2(n);
  for (let i = 0; i < n/2; i++) { cos[i] = Math.cos(2*Math.PI*i/n); sin[i] = Math.sin(2*Math.PI*i/n); }
  for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i>>b)&1) << (bits-1-b); rev[i] = r; }
  const win = Float64Array.from({length:n}, (_, i) => .5 - .5*Math.cos(2*Math.PI*i/n));
  const re = new Float64Array(n), im = new Float64Array(n), mag = new Float64Array(n/2);
  return (x, at) => {
    for (let i = 0; i < n; i++) { const j = rev[i]; re[j] = (x[at+i] || 0)*win[i]; im[j] = 0; }
    for (let s = 2; s <= n; s *= 2) for (let i = 0, h = s/2, st = n/s; i < n; i += s) for (let j = 0, k = 0; j < h; j++, k += st) {
      const a = i+j, b = a+h, tr = re[b]*cos[k] + im[b]*sin[k], ti = im[b]*cos[k] - re[b]*sin[k];
      re[b] = re[a]-tr; im[b] = im[a]-ti; re[a] += tr; im[a] += ti;
    }
    for (let i = 0; i < n/2; i++) mag[i] = Math.hypot(re[i], im[i]);
    return mag;
  };
}
// Picos del espectro: [nota MIDI con decimales, amplitud, ...]
function peaks(mag, sr) {
  const out = [], bin = sr/(mag.length*2), lo = Math.max(2, Math.floor(50/bin)), hi = Math.min(mag.length-2, Math.ceil(2100/bin));
  let max = 0; for (let k = lo; k < hi; k++) if (mag[k] > max) max = mag[k];
  for (let k = lo; k < hi; k++) if (mag[k] > mag[k-1] && mag[k] >= mag[k+1] && mag[k] > max*.01) {
    const a = Math.log(mag[k-1]+1e-9), b = Math.log(mag[k]+1e-9), c = Math.log(mag[k+1]+1e-9);
    out.push(69 + 12*Math.log2((k + .5*(a-c)/(a-2*b+c || 1))*bin/440), mag[k]);
  }
  return out;
}
const HARM = [[12,.45],[19,.4],[24,.3],[28,.25],[31,.2],[34,.12]];
function chroma(pk, tune) { // 24 valores: 12 de armonía + 12 de bajo
  const P = new Float64Array(140), c = new Float64Array(24);
  for (let i = 0; i < pk.length; i += 2) { const m = pk[i]-tune, r = Math.round(m), d = m-r; if (r > 20 && r < 110) P[r] += pk[i+1]*Math.exp(-d*d*12); }
  for (let m = 30; m < 100; m++) if (P[m] > 0) for (const [h, w] of HARM) P[m+h] = Math.max(0, P[m+h] - w*P[m]);
  for (let m = 30; m < 97; m++) { const v = Math.sqrt(P[m]); if (m >= 45) c[m%12] += v*(m > 84 ? .4 : 1); if (m < 53) c[12+m%12] += v; }
  return c;
}
const LIST = [];
for (const q in Q) if (Q[q][1] !== null) for (let r = 0; r < 12; r++) {
  const t = new Float64Array(12), iv = Q[q][0]; iv.forEach((i, k) => t[(r+i)%12] = k === 3 ? .75 : 1);
  const n = Math.hypot(...t); LIST.push({ r, q, t: t.map(v => v/n), pen: Q[q][1], fifth: (r+iv[2])%12 });
}
function scores(c, key) { // parecido de cada acorde con el croma
  let n = 0, b = 0; for (let i = 0; i < 12; i++) { n += c[i]*c[i]; b = Math.max(b, c[12+i]); }
  n = Math.sqrt(n) || 1; b = b || 1;
  return LIST.map(l => {
    let s = 0; for (let i = 0; i < 12; i++) s += l.t[i]*c[i];
    s = s/n - l.pen + .09*c[12+l.r]/b + .02*c[12+l.fifth]/b;
    if (key) { const off = Q[l.q][0].filter(i => !key.scale.has((l.r+i)%12)).length; s -= .02*off; }
    return s;
  });
}
const KM = [6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88], Km = [6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
function findKey(h) {
  const cor = (p, r) => { const mp = p.reduce((a,b)=>a+b)/12, mh = h.reduce((a,b)=>a+b)/12; let s = 0, a = 0, b = 0;
    for (let i = 0; i < 12; i++) { const x = p[i]-mp, y = h[(i+r)%12]-mh; s += x*y; a += x*x; b += y*y; } return s/Math.sqrt(a*b || 1); };
  let best = { v: -9 };
  for (let r = 0; r < 12; r++) for (const minor of [false, true]) { const v = cor(minor ? Km : KM, r); if (v > best.v) best = { v, r, minor }; }
  best.scale = new Set((best.minor ? [0,2,3,5,7,8,10,11] : [0,2,4,5,7,9,11]).map(i => (i+best.r)%12));
  return best;
}
function findBeats(x) {
  const n = 1024, h = 256, fft = makeFFT(n), T = Math.max(1, Math.floor((x.length-n)/h)), env = new Float64Array(T), rate = SR/h;
  let prev = new Float64Array(n/2);
  for (let t = 0; t < T; t++) { const m = fft(x, t*h); let s = 0; for (let k = 2; k < n/2; k++) { const v = Math.log1p(20*m[k]); if (v > prev[k]) s += v-prev[k]; prev[k] = v; } env[t] = s; }
  env[0] = 0;
  const loc = Float64Array.from(env, (v, t) => { let s = 0, c = 0; for (let j = Math.max(0,t-20); j <= Math.min(T-1,t+20); j++) { s += env[j]; c++; } return Math.max(0, v-s/c); });
  let sd = 0; for (const v of loc) sd += v*v; sd = Math.sqrt(sd/T) || 1; for (let t = 0; t < T; t++) loc[t] /= sd;
  const ac = L => { let s = 0; for (let t = L; t < T; t++) s += loc[t]*loc[t-L]; return s/T; };
  let P = Math.round(rate*.55), best = -1;
  for (let L = Math.round(rate*60/190); L <= rate*60/55; L++) { const o = Math.log2(L/rate/.55), v = (ac(L)+.5*ac(2*L)+.25*ac(4*L))*Math.exp(-.5*(o/.6)**2); if (v > best) { best = v; P = L; } }
  // Programación dinámica: pulsos regulares que caen sobre ataques
  const C = new Float64Array(T), from = new Int32Array(T).fill(-1);
  for (let t = 0; t < T; t++) { let b = -1e9, bi = -1; for (let j = Math.max(0, t-2*P); j <= t-Math.round(P/2); j++) { const v = C[j] - 60*Math.log((t-j)/P)**2; if (v > b) { b = v; bi = j; } }
    C[t] = loc[t] + (bi >= 0 ? Math.max(0,b) : 0); if (bi >= 0 && b > 0) from[t] = bi; }
  let e = T-1; for (let t = Math.max(0, T-P); t < T; t++) if (C[t] > C[e]) e = t;
  const out = []; for (let t = e; t >= 0; t = from[t]) out.unshift((t*h + n/2)/SR);
  const p = P/rate; while (out[0] > p*.9) out.unshift(out[0]-p);
  return { beats: out, bpm: 60/((out[out.length-1]-out[0])/(out.length-1) || p) };
}
function viterbi(S, cost) {
  const K = S[0].length, back = []; let v = S[0].slice();
  for (let t = 1; t < S.length; t++) { let bi = 0; for (let k = 1; k < K; k++) if (v[k] > v[bi]) bi = k;
    const b = new Uint16Array(K), w = new Array(K); for (let k = 0; k < K; k++) { const stay = v[k] >= v[bi]-cost; b[k] = stay ? k : bi; w[k] = S[t][k] + (stay ? v[k] : v[bi]-cost); } back.push(b); v = w; }
  let k = v.indexOf(Math.max(...v)); const path = [k]; for (let t = back.length-1; t >= 0; t--) path.unshift(k = back[t][k]); return path;
}
function analyze(x, progress = () => {}) { // x: mono a 11025 Hz
  let pk0 = 0; for (const v of x) pk0 = Math.max(pk0, Math.abs(v)); if (pk0 < 1e-4) throw new Error('silencio');
  x = x.map(v => v/pk0);
  const fft = makeFFT(N), T = Math.max(1, Math.ceil(x.length/HOP)), pks = [], rms = [], hist = [0,0];
  for (let t = 0; t < T; t++) {
    const at = t*HOP - N/2, p = peaks(fft(x, at), SR); pks.push(p);
    let e = 0; for (let i = 0; i < N; i += 4) e += (x[at+i] || 0)**2; rms.push(Math.sqrt(e*4/N));
    for (let i = 0; i < p.length; i += 2) if (p[i] > 50) { const a = 2*Math.PI*p[i]; hist[0] += p[i+1]*Math.cos(a); hist[1] += p[i+1]*Math.sin(a); }
    if (t % 200 === 0) progress(.7*t/T);
  }
  const tune = Math.atan2(hist[1], hist[0])/(2*Math.PI), ch = pks.map(p => chroma(p, tune));
  progress(.8);
  const { beats, bpm } = findBeats(x), dur = x.length/SR; progress(.95);
  const B = [], loud = []; const tot = new Float64Array(12);
  for (let i = 0; i < beats.length; i++) {
    const a = beats[i], b = beats[i+1] ?? Math.min(dur, a+60/bpm), c = new Float64Array(24); let e = 0, n = 0;
    for (let t = Math.max(0, Math.round((a+.06)*SR/HOP)); t <= Math.min(T-1, Math.round((b-.03)*SR/HOP)); t++) { for (let j = 0; j < 24; j++) c[j] += ch[t][j]; e += rms[t]; n++; }
    B.push(c); loud.push(e/(n || 1)); const s = Math.hypot(...c.subarray(0,12)) || 1; for (let j = 0; j < 12; j++) tot[j] += c[j]/s;
  }
  const key = findKey(tot), med = [...loud].sort((a,b)=>a-b)[loud.length>>1];
  const S = B.map((c, i) => [...scores(c, key), loud[i] < med*.06 ? 2 : .55]);
  const chords = viterbi(S, .16).map(k => k < LIST.length ? { r: LIST[k].r, q: LIST[k].q } : null);
  let shift = 0, bs = -1; for (let s = 0; s < 4; s++) { let n = 0; for (let i = 1; i < chords.length; i++) if (i%4 === s && chords[i] && (chords[i].r !== chords[i-1]?.r || chords[i].q !== chords[i-1]?.q)) n++; if (n > bs) { bs = n; shift = s; } }
  progress(1);
  return { beats, chords, bpm: Math.round(bpm), shift, dur, tune: Math.round(tune*100), key: { r: key.r, minor: key.minor } };
}
// Micrófono: una ventana de audio -> croma, y croma suavizado -> acorde
let liveFFT; function liveChroma(x, sr) { liveFFT ||= makeFFT(N); return chroma(peaks(liveFFT(x, 0), sr), 0); }
function bestChord(c) { const s = scores(c); let b = 0; for (let i = 1; i < s.length; i++) if (s[i] > s[b]) b = i; return { r: LIST[b].r, q: LIST[b].q, v: s[b] }; }
// Notas sueltas -> nombres posibles
function identify(notes) {
  if (!notes.length) return []; const pcs = [...new Set(notes.map(n => n%12))], bass = Math.min(...notes)%12, out = [];
  for (const q in Q) for (let r = 0; r < 12; r++) { const s = Q[q][0]; if (s.length === pcs.length && s.every(i => pcs.includes((r+i)%12))) out.push({ r, q, ...(bass !== r && { b: bass }) }); }
  return out.sort((a, b) => ('b' in a) - ('b' in b));
}
// Guitarra sintética para la canción de ejemplo
function synth(prog, bpm, sr = SR) {
  const bl = 60/bpm, x = new Float32Array(Math.ceil((prog.length*bl+1.5)*sr));
  const pluck = (t, m, g, len) => { const f = 440*2**((m-69)/12), a = Math.floor(t*sr), n = Math.min(x.length-a, len*sr);
    for (let i = 0; i < n; i++) { const s = i/sr, e = Math.exp(-3*s)*Math.min(1, s*300, (len-s)*40)*g; let v = 0; for (let h = 1; h < 7; h++) v += Math.sin(2*Math.PI*f*h*s)*Math.exp(-h*s*1.5)/h; x[a+i] += v*e; } };
  prog.forEach((c, i) => { const iv = Q[c.q][0], fresh = i%4 === 0 || prog[i-1].r !== c.r;
    if (fresh || i%2 === 0) pluck(i*bl, 36+(c.r+8)%12+4, .3, bl*2);
    for (const [k, off] of (i%4 === 3 ? [0,.5] : [0]).entries()) iv.forEach((n, j) => pluck((i+off)*bl+j*.012, 52+(c.r+n+8)%12, k ? .08 : .14, bl*1.4)); });
  return x;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope)
  onmessage = e => { try { postMessage({ ok: analyze(e.data, p => postMessage({ p })) }); } catch (x) { postMessage({ err: x.message }); } };
if (typeof module !== 'undefined') module.exports = { findKey, analyze, synth, identify, liveChroma, bestChord, Q };
// Afinador: frecuencia fundamental de una ventana de audio (método McLeod). Devuelve { f, v } o null
function pitch(x, sr, lo = 27, hi = 1100, min = lo) { // min: la nota más grave posible; descarta zumbidos de la red
  const W = x.length, maxL = Math.min(W>>1, Math.ceil(sr/lo)), minL = Math.floor(sr/hi), n = W-maxL, d = new Float64Array(maxL+1);
  let e = 0; for (let i = 0; i < W; i++) e += x[i]*x[i]; if (Math.sqrt(e/W) < .002) return null;
  let m = 0; for (let i = 0; i < n; i++) m += 2*x[i]*x[i];
  for (let L = 0; L <= maxL; L++) { let a = 0; for (let i = 0; i < n; i++) a += x[i]*x[i+L]; d[L] = 2*a/(m || 1); if (L < maxL) for (let i = L; i < L+1; i++) m += x[i+n]*x[i+n]-x[i]*x[i]; }
  const tops = []; let L = 1; while (L < maxL && d[L] > 0) L++;
  while (L < maxL) { while (L < maxL && d[L] <= 0) L++; let b = L; while (L < maxL && d[L] > 0) { if (d[L] > d[b]) b = L; L++; } if (b > minL && b < maxL && b <= sr/min) tops.push(b); }
  if (!tops.length) return null; const best = Math.max(...tops.map(t => d[t])); if (best < .75) return null;
  const fine = t => { const a = d[t-1], b = d[t], c = d[t+1], q = a-2*b+c; return t + (q ? .5*(a-c)/q : 0); };
  let T = fine(tops.find(t => d[t] >= best*.98));
  for (let k = 2; k*T < maxL-2 && k < 9; k++) { let c = Math.round(k*T); const r = Math.max(1, Math.round(T*.06)); let b = c; for (let j = c-r; j <= c+r; j++) if (j > 0 && j < maxL && d[j] > d[b]) b = j; if (d[b] > best*.85) T = fine(b)/k; }
  return { f: sr/T, v: best };
}
if (typeof module !== 'undefined') module.exports.pitch = pitch;
