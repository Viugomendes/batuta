// Partituras: dibuja archivos (Guitar Pro, MusicXML) y los ejercicios de Tocar con alphaTab
const Partitura = (() => {
const D=12,NAT=[['C',0],['C',1],['D',0],['E',-1],['E',0],['F',0],['F',1],['G',0],['A',-1],['A',0],['B',-1],['B',0]],esc=x=>String(x).replace(/[&<]/g,'');
const TY={3:['16th',0,0],4:['eighth',0,1],6:['eighth',0,0],8:['quarter',0,1],9:['eighth',1,0],12:['quarter',0,0],18:['quarter',1,0],24:['half',0,0],36:['half',1,0],48:['whole',0,0],2:['16th',0,1]};
const SZ=[48,36,24,18,12,9,6,3];
function voz(ev,bars,B,staff,tab,voice){ // devuelve compases; cada nota dura hasta la siguiente o su d
 const m=Array.from({length:bars},()=>''),on=[...new Set(ev.map(e=>Math.round(e.t*D)))].sort((a,b)=>a-b),end=bars*B*D;let t=0,bad=0;
 const put=(t0,dur,ns)=>{while(dur>0){const b=Math.floor(t0/(B*D)),room=(b+1)*B*D-t0;let x=Math.min(dur,room),z=TY[x]?x:SZ.find(q=>q<=x);if(!z){bad++;z=x;}const y=TY[z]||['16th',0,0];
  const tail=`<duration>${z}</duration><voice>${voice}</voice><type>${y[0]}</type>${y[1]?'<dot/>':''}`,tm=y[2]?'<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>':'',st=staff?`<staff>${staff}</staff>`:'';
  if(!ns)m[b]+=`<note><rest/>${tail}${tm}${st}</note>`;else ns.forEach((n,i)=>{const [N,a]=NAT[n.m%12];m[b]+=`<note>${i?'<chord/>':''}<pitch><step>${N}</step>${a?`<alter>${a}</alter>`:''}<octave>${Math.floor(n.m/12)-1}</octave></pitch>${tail}${tm}${st}<notations><technical>${n.f?`<fingering>${n.f}</fingering>`:''}${n.s!=null?`<string>${6-n.s}</string><fret>${n.fr}</fret>`:''}</technical></notations></note>`;});
  t0+=z;dur-=z;ns=null;}};
 on.forEach((o,i)=>{if(o>t)put(t,o-t);const ns=ev.filter(e=>Math.round(e.t*D)===o),nx=on[i+1]??end;const g=nx-o,d=Math.round((ns[0].d/.95)*D);const dur=Math.min(g,Math.max(d,Math.min(g,12)));put(o,dur,ns);t=o+dur;});if(t<end)put(t,end-t);return{m,bad};}
function mxml(x,ev,len,B=4){const bars=Math.ceil(len/B),g=x.i==='guitarra';let ev2=ev.flatMap(e=>e.ms?e.frs.map((fr,s)=>({...e,ms:0,s,fr,f:0,m:[40,45,50,55,59,64][s]+fr})).filter(n=>n.fr>=0):[e]);
 const parts=g?[[1,ev2]]:[[1,ev2.filter(e=>e.h!=='L')],[2,ev2.filter(e=>e.h==='L')]];const v=parts.map(([s,e])=>voz(e,bars,B,g?0:s,g,s));let bad=v.reduce((a,b)=>a+b.bad,0);
 const tun=g?'<staff-details><staff-lines>6</staff-lines>'+[['E',2],['A',2],['D',3],['G',3],['B',3],['E',4]].map(([n,o],i)=>`<staff-tuning line="${i+1}"><tuning-step>${n}</tuning-step><tuning-octave>${o}</tuning-octave></staff-tuning>`).join('')+'</staff-details>':'';
 const attr=g?`<staves>1</staves><clef><sign>G</sign><line>2</line><clef-octave-change>-1</clef-octave-change></clef>${tun}`:`<staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef>`;
 let q='';for(let b=0;b<bars;b++)q+=`<measure number="${b+1}">${b?'':`<attributes><divisions>${D}</divisions><key><fifths>0</fifths></key><time><beats>${B}</beats><beat-type>4</beat-type></time>${attr}</attributes>`}${v.map(z=>z.m[b]).join(`<backup><duration>${B*D}</duration></backup>`)}</measure>`;
 return`<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>${esc(x.n)}</part-name>${g?'<score-instrument id="P1-I1"><instrument-name>Guitarra</instrument-name></score-instrument><midi-instrument id="P1-I1"><midi-channel>1</midi-channel><midi-program>26</midi-program></midi-instrument>':''}</score-part></part-list><part id="P1">${q}</part></score-partwise>`;}

const ES = /\.(gp[345x]?|gpx|musicxml|mxl|xml)$/i; let lib;
const carga = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/alphaTab.min.js'; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no(new Error('red')); }; document.head.append(s); });
async function dibuja(el, bytes, tab) { // devuelve los nombres de las pistas y una función para cambiar
  await carga(); el.innerHTML = '<div class="pa"></div>'; const a = alphaTab, box = el.firstChild;
  const api = new a.AlphaTabApi(box, { core:{ fontDirectory:new URL('lib/font/', location.href).href, useWorkers:false, enableLazyLoading:false, engine:'svg' }, player:{ playerMode:0 }, display:{ scale:innerWidth < 600 ? .8 : 1, layoutMode:0, ...(tab === false && { staveProfile:3 }) } });
  return await new Promise((ok, no) => { api.error.on(e => no(e)); api.postRenderFinished.on(() => { const s = api.score; ok({ pistas:s ? s.tracks.map((t, i) => t.name || 'Pista '+(i+1)) : [], pon(i) { api.renderTracks([api.score.tracks[i]]); }, fin() { try { api.destroy(); } catch {} } }); }); if (!api.load(bytes)) no(new Error('formato')); });
}
return { es:f => ES.test(f.name || ''), dibuja, ejercicio:(el, x, ev, len, B) => dibuja(el, new TextEncoder().encode(mxml(x, ev, len, B))), mxml };
})();
