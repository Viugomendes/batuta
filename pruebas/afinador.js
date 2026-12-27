const {pitch}=require('../dsp.js');let worst=0,bad=0;
for(const sr of [44100,48000])for(const m of [23,28,33,38,43,40,45,50,55,59,64,60,67,69])for(const c of [-37,-4,0,12,45]){const f=440*2**((m+c/100-69)/12),x=new Float32Array(8192);
for(let i=0;i<8192;i++){let s=0;for(let h=1;h<9;h++)s+=(m<35&&h==1?.25:1)*Math.sin(2*Math.PI*f*h*i/sr+h)*Math.exp(-h*i/sr*1.2)/h;x[i]=s*.1+(Math.random()-.5)*.01}
const t=Date.now(),r=pitch(x,sr);const e=r?1200*Math.log2(r.f/f):999;if(Math.abs(e)>3){bad++;console.log(sr,m,c,e)}else worst=Math.max(worst,Math.abs(e))}
console.log('fallos',bad,'peor error en centésimas',worst.toFixed(2));const x=new Float32Array(8192).map(()=>Math.random()-.5);const t=Date.now();for(let i=0;i<20;i++)pitch(x,48000);console.log('ms',(Date.now()-t)/20,'ruido',pitch(x,48000))
