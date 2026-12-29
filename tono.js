// Afinador: oye una nota suelta y dice a qué cuerda se acerca y cuánto le falta. Funciona en la página y en Node.
// Idea: quitar del espectro lo que es ruido de fondo, buscar el periodo en lo que queda (autocorrelación, como McLeod y Boersma) y afinar el resultado solo con los armónicos de esa nota.
const Tono = (() => {
const R = 24000, W = 4096, F = 8192, TOP = 5000; // 24 kHz, 170 ms de sonido y armónicos hasta 5 kHz
const cos = new Float64Array(F/2), sin = new Float64Array(F/2), rev = new Uint32Array(F), win = new Float64Array(W), re = new Float64Array(F), im = new Float64Array(F), P = new Float64Array(F/2+1), M = new Float64Array(F/2+1);
for (let i = 0; i < F/2; i++) { cos[i] = Math.cos(2*Math.PI*i/F); sin[i] = Math.sin(2*Math.PI*i/F); }
for (let i = 0, b = Math.log2(F); i < F; i++) { let r = 0; for (let k = 0; k < b; k++) r |= ((i>>k)&1) << (b-1-k); rev[i] = r; }
for (let i = 0; i < W; i++) win[i] = .5-.5*Math.cos(2*Math.PI*(i+.5)/W);
function fft() {
  for (let i = 0; i < F; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= F; s *= 2) for (let i = 0, h = s/2, st = F/s; i < F; i += s) for (let j = 0, k = 0; j < h; j++, k += st) { const a = i+j, b = a+h, tr = re[b]*cos[k]+im[b]*sin[k], ti = im[b]*cos[k]-re[b]*sin[k]; re[b] = re[a]-tr; im[b] = im[a]-ti; re[a] += tr; im[a] += ti; }
}
// Autocorrelación de la ventana: sirve para compensar que los periodos largos se solapan menos
const wac = l => { const u = Math.min(1, l/W); return (1-u)*(2/3+Math.cos(2*Math.PI*u)/3)+Math.sin(2*Math.PI*u)/(2*Math.PI); };
const BIN = R/F, kTop = Math.floor(TOP/BIN);
// x: audio reciente a sr Hz. Devuelve { f, v } (frecuencia y claridad de 0 a 1) o null
// cerca: frecuencia que ya sonaba; mientras siga ahí no se salta a su octava
function oye(x, sr, lo = 27, hi = 1200, cerca = 0) {
  const q = Math.max(1, Math.round(sr/R)), r = sr/q, bin = r/F, n = Math.min(W, Math.floor(x.length/q)), o = x.length-n*q; let m = 0, e = 0;
  re.fill(0); im.fill(0); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < q; j++) s += x[o+i*q+j]; m += re[i] = s/q; } m /= n; for (let i = 0; i < n; i++) { const v = re[i]-m; e += v*v; re[i] = v*win[i]; }
  if (Math.sqrt(e/n) < 5e-5) return null; fft();
  const top = Math.min(F/2, Math.floor(TOP/bin)), bajo = Math.max(2, Math.floor(lo*.9/bin)); for (let k = 0; k <= F/2; k++) P[k] = k <= top+64 ? re[k]*re[k]+im[k]*im[k] : 0;
  // Ruido de fondo por zonas: un nivel que la mayoría de las frecuencias no supera
  const B = 64, fl = []; for (let k = 0; k < top; k += B) fl.push(Float64Array.from(P.subarray(Math.max(bajo, k-B/2), k+B*1.5)).sort()); const suelo = fl.map(a => a.length ? a[Math.floor(a.length*.25)] : 0);
  M.fill(0); let sum = 0, tot = 0; for (let k = bajo; k < top; k++) { const g = Math.max(0, Math.min(suelo.length-1, (k-B/2)/B)), i = Math.min(suelo.length-2, g|0), s = suelo[i]+(suelo[i+1]-suelo[i])*(g-i), v = P[k]-s*16; tot += P[k]; if (v > 0) sum += M[k] = v; }
  if (sum < tot*.15) return null;
  re.fill(0); im.fill(0); for (let k = 1; k < F/2; k++) re[k] = re[F-k] = M[k]; fft(); const z = re[0], a = Math.max(2, Math.floor(r/hi)), b = Math.min(F/2-2, Math.ceil(r/lo)), d = l => re[l]/z/wac(l);
  const tops = []; let best = 0, l = 1; while (l < b && re[l] > 0) l++; for (; l < b; l++) if (l >= a && re[l] > 0) { const v = d(l); if (v > d(l-1) && v >= d(l+1)) { tops.push([l, v]); if (v > best) best = v; } }
  let T = tops.find(t => t[1] >= best*.9); if (cerca) { const u = r/cerca, k = tops.filter(t => Math.abs(t[0]/u-1) < .03+1/u).sort((a, b) => b[1]-a[1])[0]; if (k && k[1] > (k[0] > T[0]*1.5 ? T[1]+.01 : best*.55)) T = k; }
  if (best < .55) return null; const t = T[0];
  // Segunda pasada: solo los armónicos de esa nota, sin otras cuerdas ni zumbidos, y el máximo exacto entre muestras
  const f0 = r/t/bin, L = []; let en = 0; for (let h = 1; h*f0 < top && h < 24; h++) { const an = Math.max(3.5, Math.min(f0*.3, h*f0*.02)); for (let k = Math.max(bajo, Math.ceil(h*f0-an)); k <= h*f0+an && k < top; k++) if (M[k] > 0) { L.push(k); en += M[k]; } }
  if (en < sum*.35) return null; const C = u => { let s = 0; for (const k of L) s += M[k]*Math.cos(2*Math.PI*k*u/F); return s/wac(u); };
  let p = t*.965, c = t*1.035; { let bu = t, bv = -Infinity, st = Math.min(.5, t/200); for (let u = p; u <= c; u += st) { const v = C(u); if (v > bv) { bv = v; bu = u; } } p = bu-st; c = bu+st; }
  const G = (Math.sqrt(5)-1)/2; let u = c-G*(c-p), w = p+G*(c-p), cu = C(u), cw = C(w); while (c-p > t*2e-5) { if (cu > cw) { c = w; w = u; cw = cu; u = c-G*(c-p); cu = C(u); } else { p = u; u = w; cu = cw; w = p+G*(c-p); cw = C(w); } }
  return { f:r/((p+c)/2), v:Math.min(1, best), e:Math.sqrt(e/n) };
}
// Sigue una cuerda en el tiempo. lee() se llama unas 20 veces por segundo y devuelve { i, t, c, m, ok, viva } o null
//   i: cuerda (null en cromático), t: nota buscada, c: centésimas que se aparta, m: nota que suena, ok: afinada, viva: suena ahora (si no, es la última lectura)
function sigue(cuerdas, A = 440, fija = null) {
  const lo = A*2**(((cuerdas.length ? Math.min(...cuerdas)-7 : 26)-69)/12), midi = f => 69+12*Math.log2(f/A); let h = [], duda = [], nivel = [], ult = null, visto = -1e9, nace = 0, cu = null, ok = false;
  function cuerda(m) { // un armónico en el traste 12 suena una octava arriba: es la misma cuerda
    if (!cuerdas.length) return [null, Math.round(m), m]; if (fija != null) { const k = Math.round((m-cuerdas[fija])/12); return [fija, cuerdas[fija], k && Math.abs(m-cuerdas[fija]-12*k) < 1.5 ? m-12*k : m]; }
    let b = null; cuerdas.forEach((x, i) => { for (const [n, p] of [[m, 0], [m-12, 1.2]]) { const d = Math.abs(n-x)+p; if (p && Math.abs(n-x) > .5) continue; if (!b || d < b[0]) b = [d, i, x, n]; } }); return b.slice(1); }
  return { lee(x, sr, t) {
    let e = 0; const a = Math.max(0, x.length-Math.round(sr*.04)); for (let i = a; i < x.length; i++) e += x[i]*x[i]; e = Math.sqrt(e/(x.length-a)); const golpe = nivel.length > 2 && e > 1.7*Math.max(...nivel.slice(-3)) && e > 5e-4; nivel.push(e); if (nivel.length > 6) nivel.shift();
    if (golpe) { h = []; duda = []; } const p = oye(x, sr, lo, 1300, h.length ? A*2**((h.at(-1)-69)/12) : 0);
    if (!p) { if (t-visto > 400) { h = []; ok = false; } return ult && t-visto < 5000 ? { ...ult, viva:t-visto < 250 } : ult = null; }
    const m = midi(p.f); if (h.length && Math.abs(m-h.at(-1)) < .6) { h.push(m); duda = []; if (h.length > 7) h.shift(); }
    else { if (duda.length && Math.abs(m-duda.at(-1)) > .4) duda = []; duda.push(m); const n = h.length > 3 ? 2**Math.abs((m-h.at(-1))/12) : 0, k = Math.round(n); if (duda.length < (!n ? 2 : k > 1 && t-nace > 700 && Math.abs(n-k) < .03*k ? 20 : 3)) return ult ? { ...ult, viva:h.length > 0 } : null; h = duda; duda = []; nace = t; ok = false; } // sin un golpe nuevo, un cambio se confirma antes de creerlo; y si es un múltiplo de lo que sonaba, casi seguro es un armónico
    visto = t; const mm = [...h].sort((a, b) => a-b)[h.length>>1]; let [i, tg, n] = cuerda(mm);
    if (cu && i !== cu[0]) ok = false; cu = [i, tg]; const c = (n-tg)*100; ok = t-nace > 350 && Math.abs(c) <= (ok ? 6 : 4); return ult = { i, t:tg, c, m:mm, ok, viva:true }; } };
}
return { oye, sigue };
})();
if (typeof module !== 'undefined') module.exports = Tono;
