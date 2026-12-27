const D=require('../dsp.js');const fs=require('fs');
const N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const P=s=>s.split(' ').flatMap(c=>{const m=c.match(/^([A-G]#?)(.*)$/);return Array(4).fill({r:N.indexOf(m[1]),q:m[2]})});
const songs=[['C G Am F C G F C',100],['Em C G D Em C G B7',84],['Dm7 G7 Cmaj7 Am7 Dm7 G7 Cmaj7 Cmaj7',120],['F#m D A E F#m D Bm C#',140],['Asus4 A Dsus4 D E7 A Bdim E',76]];
for(const [s,b] of songs)for(const mode of ['limpio','ruido+bateria+desafinado']){
 const truth=P(s+' '+s);let x=D.synth(truth,b);
 if(mode!='limpio'){const bl=60/b*11025;let y=new Float32Array(x.length);for(let i=0;i<y.length;i++){const p=i*1.015,k=p|0;y[i]=(x[k]||0)+(Math.random()-.5)*.05;const bt=(i*1.015)%bl;if(bt<900)y[i]+=(Math.random()-.5)*.6*Math.exp(-bt/250)}x=y}
 const sc=mode=='limpio'?1:1/1.015;const t0=Date.now();const r=D.analyze(x);let ok=0,root=0,n=0;
 for(let t=.2;t<truth.length*60/b*sc;t+=.1){const g=truth[Math.min(truth.length-1,Math.floor(t/(60/b*sc)))];let i=r.beats.findLastIndex(v=>v<=t+.05);const c=r.chords[Math.max(i,0)];n++;if(c&&c.r==g.r){const mi=q=>D.Q[q][0].includes(3);if(c.q==g.q)ok++;if(mi(c.q)==mi(g.q))root++}}
 console.log(mode,s,'| exacto',(ok/n*100).toFixed(0),'mayor/menor',(root/n*100).toFixed(0),'bpm',b,r.bpm,'key',N[r.key.r]+(r.key.minor?'m':''),'shift',r.shift,'tune',r.tune,Date.now()-t0+'ms')}
console.log(D.identify([60,64,67,69]),D.identify([64,67,72]));
