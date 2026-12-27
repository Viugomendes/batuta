// Separa una canción en voz, batería, bajo y resto con el modelo de Spleeter (Deezer, MIT), dentro del dispositivo.
importScripts('ort.wasm.min.js');
ort.env.wasm.wasmPaths = new URL('./', location.href).href; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(6, navigator.hardwareConcurrency || 2) : 1;
const N = 4096, H = 1024, T = 512, F = 1024, NOM = ['voz','bateria','bajo','resto'];
const win = Float64Array.from({ length:N }, (_, i) => .5-.5*Math.cos(2*Math.PI*i/N)), rev = new Uint16Array(N), co = new Float64Array(N/2), si = new Float64Array(N/2);
for (let i = 0; i < N; i++) rev[i] = rev[i>>1]>>1 | (i&1)<<11; for (let i = 0; i < N/2; i++) { co[i] = Math.cos(2*Math.PI*i/N); si[i] = -Math.sin(2*Math.PI*i/N); }
function fft(a, b) { // complejo, en el sitio
  for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = a[i]; a[i] = a[j]; a[j] = t; t = b[i]; b[i] = b[j]; b[j] = t; } }
  for (let s = 2; s <= N; s <<= 1) { const h = s>>1, k = N/s; for (let i = 0; i < N; i += s) for (let j = 0, w = 0; j < h; j++, w += k) { const p = i+j, q = p+h, x = a[q]*co[w]-b[q]*si[w], y = a[q]*si[w]+b[q]*co[w]; a[q] = a[p]-x; b[q] = b[p]-y; a[p] += x; b[p] += y; } }
}
let stems; // cuatro Int16Array, izquierda y derecha intercaladas
async function separa(L, R) {
  const len = L.length, S = []; for (let i = 0; i < 4; i++) { S.push(await ort.InferenceSession.create(NOM[i]+'.onnx', { executionProviders:['wasm'] })); postMessage({ p:.02*(i+1) }); }
  const segs = Math.ceil((len+N)/(T*H)), a = new Float64Array(N), b = new Float64Array(N), re = new Float32Array(T*N), im = new Float32Array(T*N), X = new Float32Array(2*T*F), tail = NOM.map(() => new Float32Array(2*(T*H+N)));
  stems = NOM.map(() => new Int16Array(2*len));
  for (let g = 0; g < segs; g++) {
    for (let t = 0; t < T; t++) { const o = (g*T+t)*H-N, z = t*N; // z = izquierda + i·derecha: una sola transformada para las dos
      for (let i = 0; i < N; i++) { const p = o+i, v = p >= 0 && p < len; a[i] = v ? L[p]*win[i] : 0; b[i] = v ? R[p]*win[i] : 0; } fft(a, b); re.set(a, z); im.set(b, z);
      for (let k = 0; k < F; k++) { const m = N-k & N-1; X[t*F+k] = Math.hypot(a[k]+a[m], b[k]-b[m])/2; X[(T+t)*F+k] = Math.hypot(b[k]+b[m], a[m]-a[k])/2; } }
    const Y = []; for (let s = 0; s < 4; s++) { Y.push((await S[s].run({ x:new ort.Tensor('float32', X, [1,2,T,F]) })).y.data); postMessage({ p:.08+.92*(g+(s+1)/5)/segs }); }
    const tot = new Float32Array(2*T*F); for (const y of Y) for (let i = 0; i < tot.length; i++) tot[i] += y[i]*y[i];
    const ml = new Float64Array(N/2+1), mr = new Float64Array(N/2+1);
    for (let s = 0; s < 4; s++) { const y = Y[s], out = tail[s];
      for (let t = 0; t < T; t++) { const z = t*N; let sl = 0, sr = 0;
        for (let k = 0; k < F; k++) { const i = t*F+k, j = i+T*F; sl += ml[k] = (y[i]*y[i]+2.5e-11)/(tot[i]+1e-10); sr += mr[k] = (y[j]*y[j]+2.5e-11)/(tot[j]+1e-10); } ml.fill(sl/F, F); mr.fill(sr/F, F); // por encima de 11 kHz, la media
        for (let k = 0; k < N; k++) { const m = N-k & N-1, h = k <= N/2 ? k : N-k, zr = re[z+k], zi = im[z+k], wr = re[z+m], wi = im[z+m], lr = (zr+wr)/2*ml[h], li = (zi-wi)/2*ml[h], rr = (zi+wi)/2*mr[h], ri = (wr-zr)/2*mr[h]; a[k] = lr-ri; b[k] = -(li+rr); } // conjugado: la inversa se hace con la directa
        fft(a, b); for (let i = 0; i < N; i++) { const w = win[i]/N/1.5, p = 2*(t*H+i); out[p] += a[i]*w; out[p+1] -= b[i]*w; } }
      const o = 2*(g*T*H-N), d = stems[s]; for (let i = 0; i < 2*T*H; i++) { const p = o+i; if (p >= 0 && p < d.length) d[p] = Math.max(-32768, Math.min(32767, Math.round(out[i]*32767))); } out.copyWithin(0, 2*T*H); out.fill(0, 2*N); }
    postMessage({ p:.08+.92*(g+1)/segs });
  }
  for (const s of S) await s.release();
}
function mezcla(v) { // WAV con el volumen elegido de cada pista
  const n = stems[0].length, b = new ArrayBuffer(44+2*n), d = new DataView(b), o = new Int16Array(b, 44), w = (p, s) => [...s].forEach((c, i) => d.setUint8(p+i, c.charCodeAt())); w(0,'RIFF'); d.setUint32(4, 36+2*n, true); w(8,'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, 44100, true); d.setUint32(28, 176400, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36,'data'); d.setUint32(40, 2*n, true);
  const [p, q, r, s] = stems, [e, f, g, h] = v; for (let i = 0; i < n; i++) { const x = p[i]*e+q[i]*f+r[i]*g+s[i]*h; o[i] = x > 32767 ? 32767 : x < -32768 ? -32768 : x; } return new Blob([b], { type:'audio/wav' });
}
onmessage = async ({ data:m }) => { try {
  if (m.L) { await separa(m.L, m.R); postMessage({ listo:1, blob:new Blob(stems) }); }
  if (m.blob) { const x = new Int16Array(await m.blob.arrayBuffer()), n = x.length/4; stems = [0,1,2,3].map(i => x.subarray(i*n, i*n+n)); postMessage({ listo:1 }); }
  if (m.v) postMessage({ wav:mezcla(m.v), n:m.n });
} catch (e) { postMessage({ err:String(e?.message || e) }); } };
