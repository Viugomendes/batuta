// Acordes con ChordNet (Music X Lab, ISMIR 2019, MIT): espectro, red neuronal y Viterbi. Entrada: mono a 22050 Hz
const ChordNet = (() => {
const SR=22050,HOP=512,BPO=36,Q=1/(2**(1/BPO)-1),F0=23.124651419;
const half=(()=>{const M=47,h=new Float32Array(2*M+1);let s=0;for(let i=-M;i<=M;i++){h[i+M]=(i?Math.sin(Math.PI*i/2)/(Math.PI*i):.5)*(.42+.5*Math.cos(Math.PI*i/(M+1))+.08*Math.cos(2*Math.PI*i/(M+1)));s+=h[i+M]}return h.map(v=>v/s)})();
function dec(x){const n=x.length>>1,y=new Float32Array(n),M=half.length>>1;for(let i=0;i<n;i++){let s=0,c=2*i;s=half[M]*(x[c]||0);for(let k=1;k<=M;k+=2)s+=half[M+k]*((x[c+k]||0)+(x[c-k]||0));y[i]=s}return y}
function cqt(x,tune=0){ // tune: semitonos. Devuelve Float32Array T*252 (magnitud, escala de librosa.hybrid_cqt)
  let t=tune*3;t-=Math.round(t);const T=1+Math.floor(x.length/HOP),out=new Float32Array(T*252);let y=x,sr=SR,hop=HOP,b=251;
  for(;b>=0;){ const lo=sr>200?.2*sr:0;
    for(;b>=0;b--){const f=F0*2**((b+18+t)/BPO);if(f<lo)break;const L=Q*sr/f,m=Math.floor(L/2),c=new Float32Array(2*m+1),s=new Float32Array(2*m+1);let w=0;
      for(let i=-m;i<=m;i++){const h=.5+.5*Math.cos(2*Math.PI*i/L);w+=h;c[i+m]=h*Math.cos(2*Math.PI*f*i/sr);s[i+m]=h*Math.sin(2*Math.PI*f*i/sr)}
      const g=Math.sqrt(Q*SR/f)/w,n=c.length;
      for(let k=0;k<T;k++){const a=k*hop-m,i0=Math.max(0,-a),i1=Math.min(n,y.length-a);let re=0,im=0;for(let i=i0;i<i1;i++){const v=y[a+i];re+=v*c[i];im+=v*s[i]}out[k*252+b]=g*Math.hypot(re,im)} }
    if(b>=0){y=dec(y);sr/=2;hop/=2} }
  return {X:out,T};
}
const softlog=(y,o,a,b)=>{let m=-1e9;for(let i=a;i<b;i++)m=Math.max(m,y[o+i]);let s=0;for(let i=a;i<b;i++)s+=Math.exp(y[o+i]-m);return m+Math.log(s)};
const CUT=[0,73,86,90,94,97,100];
async function run(ort,ses,X,T,win=0){ // probabilidades por fotograma, media de los modelos; win = fotogramas por trozo (0 = entera)
  const P=new Float32Array(T*100),W=win||T,ov=win?86:0;
  for(let a=0;a<T;a+=W){const s=Math.max(0,a-ov),e=Math.min(T,a+W+ov);
    for(const S of ses){const y=(await S.run({x:new ort.Tensor('float32',X.subarray(s*252,e*252),[1,e-s,252])})).y.data;
      for(let t=a;t<Math.min(T,a+W);t++){const o=(t-s)*100;for(let h=0;h<6;h++){const z=softlog(y,o,CUT[h],CUT[h+1]);for(let i=CUT[h];i<CUT[h+1];i++)P[t*100+i]+=Math.exp(y[o+i]-z)/ses.length}}}}
  return P;
}
function viterbi(P,T,LIST,cost=30){const K=LIST.length,from=new Uint16Array(T*K);let v=new Float64Array(K).fill(-1e18),w=new Float64Array(K);v[0]=0;let mx=0;const lp=new Float32Array(100);
  const idx=LIST.map(([a])=>{const r=[a[0]];if(a[1]+1>=0)r.push(73+a[1]+1);for(let i=2;i<6;i++)if(a[i]>=0&&a[i]<CUT[i+1]-CUT[i])r.push(CUT[i]+a[i]);return r});
  for(let t=0;t<T;t++){for(let i=0;i<100;i++)lp[i]=Math.log(P[t*100+i]+1e-12);const d=v[mx]-cost;let b=0;
    for(let k=0;k<K;k++){let s=0;for(const i of idx[k])s+=lp[i];const stay=t===0||v[k]>d;from[t*K+k]=stay?k:mx;w[k]=(stay?v[k]:d)+s;if(w[k]>w[b])b=k}[v,w]=[w,v];mx=b}
  const path=new Uint16Array(T);let k=mx;for(let t=T-1;t>=0;t--){path[t]=k;k=from[t*K+k]}
  return path;
}

const NOTA = { C:0,'C#':1,D:2,Eb:3,E:4,F:5,'F#':6,G:7,Ab:8,A:9,Bb:10,B:11 }, CAL = { maj:'',min:'m','7':'7',maj7:'maj7',min7:'m7','9':'9',maj9:'maj9',min9:'m9','11':'11','13':'13',sus2:'sus2',sus4:'sus4','sus4(b7)':'7sus4',dim:'dim',dim7:'dim7',hdim7:'m7b5',aug:'aug' }, BAJO = { '2':2,b3:3,'3':4,'5':7,b7:10 };
function lee(l) { if (l === 'N') return null; const [n, q] = l.split(':'), [c, b] = q.split('/'), r = NOTA[n]; return { r, q:CAL[c] ?? '', ...(b && { b:(r+BAJO[b])%12 }) }; }
async function mejora(ort, ses, LISTA, x, base, D, avisa = () => {}) { // sustituye los acordes de base, que ya trae los pulsos
  const { X, T } = cqt(x, base.tune/100); avisa(.6); const P = await run(ort, [ses], X, T, 1300); avisa(.95); const p = viterbi(P, T, LISTA), h = new Float64Array(12), L = LISTA.map(([, l]) => lee(l));
  const chords = base.beats.map((a, i) => { const e = base.beats[i+1] ?? base.dur, n = new Map(); let m = 0, k = 0; for (let t = Math.max(0, Math.round((a+.05)*SR/HOP)); t < Math.min(T, Math.round(e*SR/HOP)); t++) { const c = (n.get(p[t]) || 0)+1; n.set(p[t], c); if (c > m) { m = c; k = p[t]; } } return L[k] && { ...L[k] }; });
  for (let t = 0; t < T; t++) { const c = L[p[t]]; if (c) D.Q[c.q][0].forEach((i, k) => h[(c.r+i)%12] += k ? 1 : 1.5); } if (!chords.some(Boolean)) return base; const key = D.findKey([...h]);
  let shift = 0, bs = -1; const di = (a, b) => (a && a.r+a.q) !== (b && b.r+b.q); for (let s = 0; s < 4; s++) { let n = 0; for (let i = 1; i < chords.length; i++) if (i%4 === s && chords[i] && di(chords[i], chords[i-1])) n++; if (n > bs) { bs = n; shift = s; } }
  return { ...base, chords, shift, key:{ r:key.r, minor:key.minor } };
}
return { mejora, SR };
})();
if (typeof module !== 'undefined') module.exports = ChordNet;
