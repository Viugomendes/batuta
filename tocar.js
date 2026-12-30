// Apartado Tocar: técnica de piano y guitarra con metrónomo, teclado, tablatura y escucha por micrófono
const Tocar = (() => {
const $ = i => document.getElementById(i), mod = (a, n = 12) => ((a%n)+n)%n, esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';');
const es = () => Canciones.opt.nota !== 'en', NES = ['Do','Do#','Re','Mib','Mi','Fa','Fa#','Sol','Lab','La','Sib','Si'], NEN = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'], nn = p => (es() ? NES : NEN)[mod(p)];
const TUN = [40,45,50,55,59,64], MAJ = [0,2,4,5,7,9,11], MIN = [0,2,3,5,7,8,10];

/* ---------- Constructores ----------
   Cada nota: t y d en pulsos, m MIDI, h mano (L/R), f dedo, s cuerda (0 = 6ª), fr traste, a ligado (h/p), v fuerza, u púa (d/u) */
const run = (ms, st, x = {}) => ms.map((n, i) => ({ t:i*st, d:st*.95, v:.8, ...n, ...x }));
const G = (s, fr, f, o = {}) => ({ s, fr, f, m:TUN[s]+fr, ...o });
const pick = l => l.map((n, i) => ({ ...n, u: n.a ? undefined : i%2 ? 'u' : 'd' }));
const both = (R, L, h) => [...(h !== 'L' ? R.map(n => ({ ...n, h:'R' })) : []), ...(h !== 'R' ? L.map(n => ({ ...n, h:'L' })) : [])].sort((a, b) => a.t-b.t);
const shift = (l, t) => l.map(n => ({ ...n, t:n.t+t })), len = l => Math.max(...l.map(n => n.t+n.d));

// Pentatónica por posiciones CAGED. Las cinco cajas salen de los grados de la escala en cada cuerda
const PENT = [0,3,5,7,10];
function box(key, pos) { // key: tónica menor. pos 1-5
  const root = mod(key-4), start = root+PENT[pos-1], out = []; // traste de la 6ª cuerda donde empieza la caja
  const base = start >= 12 ? start-12 : start; let prev = TUN[0]+base-1; // se encadenan dos notas por cuerda
  const inS = m => PENT.includes(mod(m-key)); for (let s = 0; s < 6; s++) for (let k = 0; k < 2; k++) { let m = prev+1; while (!inS(m)) m++; prev = m; out.push([s, m-TUN[s]]); }
  if (Math.min(...out.map(x => x[1])) < 1) out.forEach(x => x[1] += 12);
  const lo = Math.min(...out.map(x => x[1])); return out.map(([s, fr], i) => { const a = out[i-i%2][1], o = Math.min(a-lo, 1)+1, f = i%2 ? Math.min(4, o+fr-a) : o; return G(s, fr, f, { root:mod(TUN[s]+fr-key) === 0, rmaj:mod(TUN[s]+fr-key-3) === 0 }); });
}
const CAGED_M = ['Sol','Mi','Re','Do','La'], CAGED_m = ['Mim','Rem','Dom','Lam','Solm'];
// Los cinco acordes CAGED de Do mayor, por el mástil
const SHAPES = [['Do',[-1,3,2,0,1,0]],['La',[-1,3,5,5,5,3]],['Sol',[8,7,5,5,5,8]],['Mi',[8,10,10,9,8,8]],['Re',[-1,-1,10,12,13,12]]];
const OPENS = { Do:[-1,3,2,0,1,0], Sol:[3,2,0,0,0,3], Re:[-1,-1,0,2,3,2], La:[-1,0,2,2,2,0], Mi:[0,2,2,1,0,0], Lam:[-1,0,2,2,1,0], Mim:[0,2,2,0,0,0], Rem:[-1,-1,0,2,3,1], Fa:[1,3,3,2,1,1] };
const cn = n => es() ? n : n.replace(/^(Do|Re|Mi|Fa|Sol|La|Si)/, x => ({ Do:'C', Re:'D', Mi:'E', Fa:'F', Sol:'G', La:'A', Si:'B' })[x]);
const chord = (n, t, d, o = {}) => ({ t, d, n, frs:OPENS[n] || o.frs, ms:(OPENS[n] || o.frs).map((f, s) => f < 0 ? -1 : TUN[s]+f).filter(x => x > 0), v:.8, ...o });
const strum = (pat, prog, st = .5) => prog.flatMap((c, b) => pat.flatMap((p, i) => p === '-' ? [] : [chord(c, b*pat.length*st+i*st, st*.95, { u:/[dD]/.test(p) ? 'd' : /[uU]/.test(p) ? 'u' : 'x', v:/[DUX]/.test(p) ? 1 : .65, mute:/[xX]/.test(p) })]));

// Piano: digitaciones de escala. Las tonalidades elegidas comparten dedos salvo Fa en la derecha
const scale = (root, sc, oct) => { const o = []; for (let k = 0; k < oct; k++) sc.forEach(i => o.push(root+12*k+i)); o.push(root+12*oct); return o; };
const fR = (oct, fa) => { const u = fa ? [1,2,3,4,1,2,3] : [1,2,3,1,2,3,4]; return [...Array(oct).fill(u).flat(), fa ? 4 : 5]; }, fL = oct => [5,4,3,2,1,3,2,...Array(oct-1).fill([1,4,3,2,1,3,2]).flat(), 1];
const updown = l => [...l, ...l.slice(0, -1).reverse()];
const zip = (ms, fs) => ms.map((m, i) => ({ m, f:fs[i] }));
const PROG = { 'I IV V I':[[0,4,7,5,3,1],[0,5,9,5,2,1],[-1,2,7,5,3,1],[0,4,7,5,3,1]], 'I V vi IV':[[0,4,7,5,3,1],[-1,2,7,5,3,1],[-3,0,4,5,3,1],[0,5,9,5,2,1]], 'I vi ii V':[[0,4,7,5,3,1],[-3,0,4,5,3,1],[2,5,9,5,3,1],[-1,2,7,5,3,1]] };
const FIVE = { '1 2 3 4 5':[1,2,3,4,5,4,3,2], 'Saltando un dedo':[1,3,2,4,3,5,4,2], 'Dedos 4 y 5':[3,4,5,4,3,5,4,5], 'Abrir y cerrar':[1,5,2,4,3,4,2,5] };
const five = (pat, root, h) => pat.map(f => ({ m:root+[0,2,4,5,7][h === 'L' ? 5-f : f-1], f }));

const HAND = { id:'h', n:'Mano', v:[['B','Las dos'],['R','Derecha'],['L','Izquierda']] }, KEYP = { id:'k', n:'Tonalidad', v:[0,7,2,9,4,5].map(k => [k, () => nn(k)]) };
const KG = { id:'k', n:'Tonalidad', v:[9,4,7,2,0,5,11].map(k => [k, () => nn(k)]) }, POS = { id:'p', n:'Posición', v:[1,2,3,4,5].map(i => [i, o => `${i}: forma de ${cn((o.md === 'M' ? CAGED_M : CAGED_m)[i-1])}`]) }, MODE = { id:'md', n:'Escala', v:[['m','Menor'],['M','Mayor']] };
const kk = o => o.md === 'M' ? mod(+o.k-3) : +o.k; // la pentatónica mayor usa las cajas de su relativa menor
const acc3 = l => l.map((n, i) => ({ ...n, v:i%3 ? .4 : 1 }));

const EX = [
  // ---- Piano
  { id:'alberti', i:'piano', c:'Acompañamientos', n:'Bajo de Alberti', g:'Grave, agudo, medio, agudo. La muñeca gira y los dedos apenas se levantan.', bpm:60, max:132, o:[KEYP,{ id:'pr', n:'Acordes', v:Object.keys(PROG).map(x => [x, x]) },{ id:'h', n:'Con melodía', v:[['L','Solo izquierda'],['B','Con la derecha']] }],
    b(o) { const L = [], R = [], r = 48+(+o.k > 6 ? +o.k-12 : +o.k); PROG[o.pr].forEach(([a, b, c, x, y, z], i) => { [[a,x],[c,z],[b,y],[c,z],[a,x],[c,z],[b,y],[c,z]].forEach(([n, f], j) => L.push({ t:i*4+j*.5, d:.48, m:r+n, f, v:j%4 ? .45 : .6 })); const hi = [a, b, c].map(n => r+n+24).filter(n => n >= r+23); R.push({ t:i*4, d:1.95, m:hi.at(-1), v:.95 }, { t:i*4+2, d:1.95, m:hi[0], v:.85 }); }); return both(R, L, o.h); } },
  { id:'balada', i:'piano', c:'Acompañamientos', n:'Acompañar una balada', g:'La izquierda abre el acorde: fundamental, 5ª y octava. La derecha marca cada pulso, más suave.', bpm:60, max:96, o:[KEYP,{ id:'pr', n:'Acordes', v:Object.keys(PROG).map(x => [x, x]) },HAND],
    b(o) { const L = [], R = [], r = 48+(+o.k > 6 ? +o.k-12 : +o.k), F = { 'I IV V I':[0,5,7,0], 'I V vi IV':[0,7,9,5], 'I vi ii V':[0,9,2,7] }[o.pr]; PROG[o.pr].forEach(([a, b, c, x, y, z], i) => { const f = r-12+(F[i] > 6 ? F[i]-12 : F[i])+(F[i] > 6 || r < 44 ? 12 : 0); [[0,5],[7,2],[12,1],[7,2]].forEach(([n, g], j) => L.push({ t:i*4+j, d:.95, m:f+n, f:g, v:.6 })); for (let j = 0; j < 4; j++) [[a,1],[b,x === 5 && y === 2 ? 3 : 2],[c,5]].forEach(([n, g]) => R.push({ t:i*4+j, d:.9, m:r+n+12, f:g, v:j ? .45 : .6 })); }); return both(R, L, o.h); } },
  { id:'boogie', i:'piano', c:'Acompañamientos', n:'Izquierda de boogie', g:'Quinta y sexta alternando, con balanceo: la primera corchea dura más que la segunda.', bpm:80, max:160, o:[KEYP], swing:1,
    b(o) { const r = 36+(+o.k), L = []; [0,5,7,0].forEach((c, i) => [7,9,7,9,7,9,7,9].forEach((n, j) => { const t = i*4+j*.5; L.push({ t, d:.45, m:r+c, f:5, v:.8 }, { t, d:.45, m:r+c+n, f:n === 7 ? 2 : 1, v:j%2 ? .6 : .8 }); })); return both([], L, 'L'); } },
  { id:'cinco', i:'piano', c:'Independencia de dedos', n:'Cinco dedos', g:'Mano quieta sobre cinco teclas. Todos los dedos deben sonar igual, también el 4 y el 5.', bpm:60, max:132, o:[{ id:'pt', n:'Patrón', v:Object.keys(FIVE).map(x => [x, x]) }, HAND, KEYP],
    b(o) { const P = [...FIVE[o.pt], ...FIVE[o.pt]], r = +o.k; const R = run(five(P, 60+r, 'R'), .25), L = run(five(P.map(f => 6-f), 48+r, 'L'), .25); return both(R, L, o.h); } },
  { id:'espejo', i:'piano', c:'Independencia de dedos', n:'Manos en espejo', g:'Los dos pulgares empiezan juntos y las manos se abren a la vez. Mismos dedos en ambas.', bpm:60, max:120, o:[{ id:'pt', n:'Patrón', v:Object.keys(FIVE).map(x => [x, x]) }],
    b(o) { const P = [...FIVE[o.pt], ...FIVE[o.pt]]; return both(run(five(P, 60, 'R'), .25), run(five(P, 48, 'L'), .25), 'B'); } },
  { id:'legsta', i:'piano', c:'Independencia de dedos', n:'Una ligada, otra picada', g:'Una mano une las notas y la otra las corta. Si se contagian, baja la velocidad.', bpm:50, max:100, o:[{ id:'w', n:'Picada', v:[['L','La izquierda'],['R','La derecha']] }],
    b(o) { const P = [...FIVE['1 2 3 4 5'], ...FIVE['1 2 3 4 5']], c = l => l.map(n => ({ ...n, d:.16 })), R = run(five(P, 60, 'R'), .5), L = run(five(P.map(f => 6-f), 48, 'L'), .5); return both(o.w === 'R' ? c(R) : R, o.w === 'L' ? c(L) : L, 'B'); } },
  { id:'dos3', i:'piano', c:'Independencia de dedos', n:'Dos contra tres', g:'La derecha hace tres notas mientras la izquierda hace dos. Dilo en voz alta: «juntos, der, iz, der».', bpm:40, max:90, o:[],
    b() { const R = [], L = []; for (let i = 0; i < 4; i++) { [0,4,7].forEach((n, j) => R.push({ t:i*2+j*2/3, d:.6, m:60+n, f:[1,3,5][j], v:j ? .6 : .85 })); [0,7].forEach((n, j) => L.push({ t:i*2+j, d:.9, m:48+n, f:j ? 1 : 5, v:j ? .6 : .85 })); } return both(R, L, 'B'); } },
  { id:'escalas', i:'piano', c:'Escalas y arpegios', n:'Escalas', g:'El pulgar pasa por debajo sin que se note en el sonido ni en el codo.', bpm:60, max:144, o:[KEYP,{ id:'sc', n:'Modo', v:[['M','Mayor'],['m','Menor natural']] },{ id:'oc', n:'Octavas', v:[[1,'Una'],[2,'Dos']] },HAND],
    b(o) { const k = +o.k, sc = o.sc === 'M' ? MAJ : MIN, oc = +o.oc, up = k > 7 ? -12 : 0, st = oc === 2 ? .25 : .5; return both(run(updown(zip(scale(60+k+up, sc, oc), fR(oc, k === 5))), st), run(updown(zip(scale(48+k+up, sc, oc), fL(oc))), st), o.h); } },
  { id:'pulgar', i:'piano', c:'Escalas y arpegios', n:'Paso del pulgar', g:'Solo el gesto que hace difíciles las escalas, aislado. Muñeca suelta y pulgar rápido.', bpm:60, max:132, o:[{ id:'h', n:'Mano', v:[['R','Derecha'],['L','Izquierda']] }],
    b(o) { const R = [[60,1],[62,2],[64,3],[65,1],[67,2],[65,1],[64,3],[62,2]], L = [[60,1],[59,2],[57,3],[55,1],[53,2],[55,1],[57,3],[59,2]]; const l = run((o.h === 'R' ? R : L).map(([m, f]) => ({ m, f })), .5); return both(l, l, o.h); } },
  { id:'arpegios', i:'piano', c:'Escalas y arpegios', n:'Arpegios', g:'Desplaza el brazo con la mano en vez de estirar los dedos.', bpm:54, max:120, o:[{ id:'k', n:'Acorde', v:[0,5,7].map(k => [k, () => nn(k)+' mayor']) },HAND],
    b(o) { const k = +o.k-(+o.k > 4 ? 12 : 0), a = r => [0,4,7,12,16,19,24].map(i => r+i); return both(run(updown(zip(a(60+k), [1,2,3,1,2,3,5])), .5), run(updown(zip(a(48+k), [5,4,2,1,4,2,1])), .5), o.h); } },
  { id:'trinos', i:'piano', c:'Rapidez', n:'Trinos por parejas', g:'Empieza lento y relajado. Si el antebrazo se tensa, para y baja 10.', bpm:60, max:160, o:[{ id:'pa', n:'Dedos', v:[['2,3','2 y 3'],['1,3','1 y 3'],['3,4','3 y 4'],['4,5','4 y 5']] },{ id:'h', n:'Mano', v:[['R','Derecha'],['L','Izquierda']] }],
    b(o) { const [a, b] = o.pa.split(',').map(Number), P = [...Array(8).fill([a, b]).flat()]; const l = run(five(o.h === 'L' ? P : P, o.h === 'L' ? 48 : 60, o.h), .25); return both(l, l, o.h); } },
  { id:'repetidas', i:'piano', c:'Rapidez', n:'Notas repetidas', g:'Cambia de dedo en cada nota: 3, 2, 1. El dedo acaricia la tecla hacia ti.', bpm:60, max:144, o:[],
    b() { return both(run([60,62,64,65].flatMap(m => [3,2,1].map((f, j) => ({ m, f, v:j ? .6 : .9 }))), 1/3), [], 'R'); } },
  { id:'dinpiano', i:'piano', c:'Dinámica', n:'Crecer y menguar', g:'De susurro a fuerte y vuelta. El peso sale del brazo; la velocidad no cambia.', bpm:60, max:108, o:[HAND],
    b(o) { const u = [1,2,3,4,5,4,3,2], P = [...u,...u,...u,...u], v = i => .15+.85*Math.sin(Math.PI*i/31), R = run(five(P, 60, 'R'), .5).map((n, i) => ({ ...n, v:v(i) })), L = run(five(P.map(f => 6-f), 48, 'L'), .5).map((n, i) => ({ ...n, v:v(i) })); return both(R, L, o.h); } },
  { id:'voces', i:'piano', c:'Dinámica', n:'Que cante la melodía', g:'La derecha fuerte y la izquierda muy suave, a la vez. Es lo que más mejora cómo suenas.', bpm:54, max:96, o:[],
    b() { const L = [], R = [[67,5],[65,4],[64,3],[62,2],[64,3],[65,4],[64,3],[60,1]].map(([m, f], i) => ({ t:i*2, d:1.95, m, f, v:1 })); [[48,55,52],[47,55,50],[48,55,52],[47,55,50],[48,55,52],[48,57,53],[48,55,52],[48,55,52]].forEach(([a, c, b], i) => [[a,5],[c,1],[b,i === 5 ? 2 : 3],[c,1]].forEach(([m, f], j) => L.push({ t:i*2+j*.5, d:.45, m, f, v:.25 }))); return both(R, L, 'B'); } },
  // ---- Guitarra
  { id:'caged', i:'guitarra', c:'Pentatónica y CAGED', n:'Pentatónica, 5 posiciones', g:'Cada posición rodea una forma del sistema CAGED. Las notas ámbar son la tónica: empieza y acaba oyéndolas.', bpm:60, max:160, o:[KG,MODE,POS],
    b(o) { return pick(run(updown(box(kk(o), +o.p)), .5)).map(n => ({ ...n, root:o.md === 'M' ? n.rmaj : n.root })); } },
  { id:'conectar', i:'guitarra', c:'Pentatónica y CAGED', n:'Unir dos posiciones', g:'Subes por una caja y bajas por la siguiente. Busca las notas que comparten.', bpm:60, max:132, o:[KG,MODE,{ id:'p', n:'Posiciones', v:[1,2,3,4].map(i => [i, `${i} y ${i+1}`]) }],
    b(o) { let a = box(kk(o), +o.p), b = box(kk(o), +o.p+1); const lo = l => Math.min(...l.map(n => n.fr)); if (lo(b) < lo(a)) b = b.map(n => ({ ...n, fr:n.fr+12, m:n.m+12 })); return pick(run([...a, ...b.slice().reverse()], .5)).map(n => ({ ...n, root:o.md === 'M' ? n.rmaj : n.root })); } },
  { id:'cagedac', i:'guitarra', c:'Pentatónica y CAGED', n:'El mismo acorde en 5 formas', g:'Un solo acorde recorriendo el mástil con las formas de Do, La, Sol, Mi y Re. Eso es CAGED.', bpm:50, max:100, o:[{ id:'k', n:'Acorde', v:[0,2,4].map(k => [k, () => nn(k)+' mayor']) }],
    b(o) { const k = +o.k; return SHAPES.map(([n, f], i) => { const frs = f.map(x => x < 0 ? -1 : x+k); return chord('', i*4, 3.8, { n:`Forma de ${cn(n)}`, frs, u:'d' }); }); } },
  { id:'sec', i:'guitarra', c:'Pentatónica y CAGED', n:'Secuencias', g:'Grupos de 3 o de 4 notas: la escala deja de sonar a escala y empieza a sonar a solo.', bpm:60, max:140, o:[{ id:'q', n:'Grupos', v:[[3,'De 3'],[4,'De 4']] },KG,POS],
    b(o) { const b = box(+o.k, +o.p), q = +o.q, l = []; for (let i = 0; i+q <= b.length; i++) for (let j = 0; j < q; j++) l.push({ ...b[i+j], v:j ? .6 : .95 }); return pick(run(l, q === 3 ? 1/3 : .25)); } },
  { id:'arana', i:'guitarra', c:'Independencia de dedos', n:'La araña', g:'Un dedo por traste. Deja apoyado cada dedo hasta que tengas que moverlo.', bpm:60, max:160, o:[{ id:'pt', n:'Orden', v:['1234','1324','1423','1243','4321'].map(x => [x, x.split('').join(' ')]) },{ id:'fr', n:'Traste', v:[[5,'5'],[1,'1'],[7,'7'],[9,'9']] }],
    b(o) { const l = []; for (const s of [0,1,2,3,4,5,5,4,3,2,1,0]) for (const f of o.pt) l.push(G(s, +o.fr+ +f-1, +f)); return pick(run(l, .5)); } },
  { id:'diag', i:'guitarra', c:'Independencia de dedos', n:'Araña en diagonal', g:'Cada dedo en una cuerda distinta. Lento: aquí manda la precisión.', bpm:50, max:110, o:[{ id:'fr', n:'Traste', v:[[5,'5'],[7,'7'],[1,'1']] }],
    b(o) { const l = []; for (const s of [0,1,2]) { for (let f = 1; f < 5; f++) l.push(G(s+f-1, +o.fr+f-1, f)); for (let f = 4; f > 0; f--) l.push(G(s+4-f, +o.fr+f-1, f)); } return pick(run(l, .5)); } },
  { id:'hammer', i:'guitarra', c:'Ligados', n:'Hammer-on', g:'Pulsa la primera y deja caer el dedo como un martillo en la segunda, sin púa. Deben sonar igual de fuerte.', bpm:60, max:140, o:[KG,POS],
    b(o) { return pick(run(box(+o.k, +o.p).map((n, i) => ({ ...n, a:i%2 ? 'h' : undefined })), .5)).map((n, i) => ({ ...n, u:n.a ? undefined : 'd' })); } },
  { id:'pull', i:'guitarra', c:'Ligados', n:'Pull-off', g:'Coloca los dos dedos antes. Al soltar, tira un poco de la cuerda hacia abajo para que suene.', bpm:60, max:140, o:[KG,POS],
    b(o) { return run(box(+o.k, +o.p).reverse().map((n, i) => ({ ...n, a:i%2 ? 'p' : undefined, u:i%2 ? undefined : 'd' })), .5); } },
  { id:'ligados', i:'guitarra', c:'Ligados', n:'Hammer y pull seguidos', g:'Una sola pulsación para tres notas. El ritmo de tresillo no puede correr.', bpm:50, max:120, o:[{ id:'pa', n:'Dedos', v:[['1,2','1 y 2'],['1,3','1 y 3'],['1,4','1 y 4'],['2,4','2 y 4']] },{ id:'fr', n:'Traste', v:[[5,'5'],[7,'7'],[9,'9']] }],
    b(o) { const [a, b] = o.pa.split(',').map(Number), l = []; for (const s of [5,4,3,2,3,4]) { l.push(G(s, +o.fr+a-1, a, { u:'d', v:.9 }), G(s, +o.fr+b-1, b, { a:'h', v:.7 }), G(s, +o.fr+a-1, a, { a:'p', v:.7 })); } return run(l, 1/3); } },
  { id:'trinog', i:'guitarra', c:'Ligados', n:'Trino', g:'Una pulsación y todo lo demás, ligado. Diez segundos y descansa: aquí se gana la fuerza.', bpm:50, max:120, o:[{ id:'pa', n:'Dedos', v:[['1,2','1 y 2'],['1,3','1 y 3'],['2,4','2 y 4'],['3,4','3 y 4']] }],
    b(o) { const [a, b] = o.pa.split(',').map(Number); return run(Array.from({ length:16 }, (_, i) => i%2 ? G(3, 6+b, b, { a:'h', v:.7 }) : G(3, 6+a, a, i ? { a:'p', v:.7 } : { u:'d', v:.95 })), .25); } },
  { id:'pua', i:'guitarra', c:'Rapidez', n:'Púa alterna', g:'Abajo, arriba, abajo, arriba. Movimiento pequeño de muñeca; acentúa la primera de cada cuatro.', bpm:60, max:180, o:[{ id:'s', n:'Cuerda', v:[[5,'1ª'],[4,'2ª'],[3,'3ª'],[0,'6ª']] }],
    b(o) { return pick(run([5,5,5,5,7,7,7,7,8,8,8,8,7,7,7,7].map((f, i) => G(+o.s, f, [1,1,1,1,3,3,3,3,4,4,4,4,3,3,3,3][i], { v:i%4 ? .55 : .95 })), .25)); } },
  { id:'rafaga', i:'guitarra', c:'Rapidez', n:'Ráfagas', g:'Tres pulsos tranquilos y uno al doble. La mano aprende la velocidad en trozos cortos.', bpm:60, max:150, o:[KG],
    b(o) { const b = box(+o.k, 1), q = [6,7,8,9,10,11], l = []; let t = 0; for (let r = 0; r < 2; r++) { [6,7,8,9,8,7].forEach(i => { l.push({ ...b[i], t, d:.48, v:.7 }); t += .5; }); [6,7,8,9].forEach((i, j) => { l.push({ ...b[i], t, d:.24, v:j ? .7 : .95 }); t += .25; }); } return pick(l); } },
  { id:'rasgueo', i:'guitarra', c:'Ritmos', n:'Rasgueos', g:'La mano no se para nunca: sube y baja siempre, aunque a veces no toque las cuerdas.', bpm:60, max:132, o:[{ id:'r', n:'Ritmo', v:[['D-d-D-d-','Negras'],['D-duD-du','Pop básico'],['D-du-ud-','Folk'],['-u-u-u-u','Reggae'],['D-d-d-','Vals'],['Dxxudxxu','Funk apagado'],['D-ud-udu','Rock']] },{ id:'pr', n:'Acordes', v:['Sol Re Mim Do','Lam Fa Do Sol','Mi La Mi La','Rem Lam Mi Lam'].map(x => [x, () => x.split(' ').map(cn).join(' ')]) }],
    b(o) { return strum([...o.r], o.pr.split(' '), .5); } },
  { id:'cambios', i:'guitarra', c:'Ritmos', n:'Cambios de acorde', g:'Mueve todos los dedos a la vez y mira el acorde siguiente antes de llegar.', bpm:50, max:120, o:[{ id:'pr', n:'Pareja', v:['Lam Do','Sol Re','Mim Sol','Do Fa','La Mi','Rem Lam'].map(x => [x, () => x.split(' ').map(cn).join(' y ')]) }],
    b(o) { return strum(['D','d'], [...o.pr.split(' '), ...o.pr.split(' ')], 1); } },
  { id:'pima', i:'guitarra', c:'Ritmos', n:'Arpegio de dedos', g:'Pulgar en el bajo; índice, medio y anular en las tres cuerdas agudas.', bpm:54, max:120, o:[{ id:'r', n:'Patrón', v:[['pima','p i m a'],['pimami','p i m a m i'],['pami','p a m i']] },{ id:'pr', n:'Acordes', v:['Do Lam Rem Sol','Lam Do Sol Mim'].map(x => [x, () => x.split(' ').map(cn).join(' ')]) }],
    b(o) { const l = []; let t = 0; for (const c of o.pr.split(' ')) { const F = OPENS[c], bs = F.findIndex(x => x >= 0); for (let r = 0; r < 2; r++) for (const p of o.r) { const s = { p:bs, i:3, m:4, a:5 }[p]; l.push({ t, d:.9, v:p === 'p' ? .9 : .6, s, fr:F[s], m:TUN[s]+F[s], pm:p, n:c, frs:F }); t += .5; } } return l; } },
  { id:'acentos', i:'guitarra', c:'Dinámica', n:'Acentos que se mueven', g:'Acento cada tres notas sobre grupos de cuatro. Las flojas, de verdad flojas.', bpm:60, max:140, o:[KG,POS],
    b(o) { return acc3(pick(run(updown(box(+o.k, +o.p)).concat(box(+o.k, +o.p)[0]), .5))); } },
  { id:'crescg', i:'guitarra', c:'Dinámica', n:'De susurro a fuerte', g:'Sube la escala creciendo y bájala apagándote. Cambia la fuerza de la púa, no la velocidad.', bpm:60, max:120, o:[KG,POS],
    b(o) { const l = updown(box(+o.k, +o.p)); return pick(run(l, .5)).map((n, i) => ({ ...n, v:.15+.85*Math.sin(Math.PI*i/(l.length-1)) })); } }
];
const byId = Object.fromEntries(EX.map(x => [x.id, x])), label = (v, o) => typeof v === 'function' ? v(o) : v;
const defs = x => { const s = Datos.get('tk.'+x.id, {}), o = {}; for (const f of x.o) o[f.id] = f.v.some(v => String(v[0]) === String(s[f.id])) ? s[f.id] : f.v[0][0]; return o; };
function build(x, o) { const ev = x.b(o).sort((a, b) => a.t-b.t); return { ev, len:Math.ceil(len(ev)-.06) }; }

/* ---------- Progreso ---------- */
const best = id => Oido.log().reduce((a, x) => x.e === 'inst' && x.i === id && x.bpm ? Math.max(a, x.bpm) : a, 0), pct = x => Math.max(0, Math.min(100, 100*(best(x.id)-x.bpm*.6)/(x.max-x.bpm*.6)));
const lastT = id => Oido.log().reduce((a, x) => x.e === 'inst' && x.i === id ? x.t : a, 0);
function routine(i) { // cuatro ejercicios de áreas distintas, primero los que llevas más tiempo sin tocar
  const cats = [...new Set(EX.filter(x => x.i === i).map(x => x.c))]; return cats.map(c => EX.filter(x => x.i === i && x.c === c).sort((a, b) => lastT(a.id)-lastT(b.id))[0]).sort((a, b) => lastT(a.id)-lastT(b.id)).slice(0, 4).map(x => x.id); }

/* ---------- Portada ---------- */
const root = $('s-tocar'); let S = null, inst = Datos.get('tk.inst', 'piano');
function home() {
  halt(); S = null; document.body.classList.remove('ses'); const cats = [...new Set(EX.filter(x => x.i === inst).map(x => x.c))], R = routine(inst);
  root.innerHTML = `<h1>Tocar</h1><div class="dos"><button data-in="piano" aria-pressed="${inst === 'piano'}">${Ico('keys')}Piano</button><button data-in="guitarra" aria-pressed="${inst === 'guitarra'}">${Ico('guitar')}Guitarra</button></div>
  <section class="scene" style="margin-bottom:26px">${ESCENA}<div><p class="eti">Rutina de hoy, 10 minutos</p><h1 style="margin-bottom:6px">Calienta conmigo</h1><p style="margin-bottom:14px;font-size:15px;line-height:1.35">${R.map(i => esc(byId[i].n)).join(', ')}</p><button class="go" data-rt="1">Empezar</button></div><div class="luna">${Quiro.svg('dirige', 136)}</div></section>
  ${inst === 'guitarra' ? `<div class="filas gui">${Curso.tarjeta()}${Mastil.tarjetas()}</div>` : ''}<h2>Instrumentos</h2><p class="soft">Para tocar libre. También se abren desde Canciones, encima de la música.</p><div class="insts">${Instrumentos.lista.map(([k, n]) => `<button data-instr="${k}">${Instrumentos.ico(k)}${n}</button>`).join('')}</div>
  ${cats.map(c => `<h2>${esc(c)}</h2><div class="ejs">${EX.filter(x => x.i === inst && x.c === c).map(x => { const b = best(x.id); return `<button data-ex="${x.id}"><b>${esc(x.n)}</b><em>${b ? b+' ppm' : ''}</em><small>${esc(x.g)}</small><span class="pr"><i style="width:${b ? Math.max(6, pct(x)) : 0}%"></i></span></button>`; }).join('')}</div>`).join('')}`;
}
root.addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!d) return; if (d.in) { inst = d.in; Datos.set('tk.inst', inst); home(); } else if (d.ex) open(d.ex); else if (d.rt) { const r = routine(inst); open(r[0], { r, n:0 }); } else if (d.hm) { finish(); home(); scrollTo(0, 0); } });

/* ---------- Ejercicio ---------- */
let P = null, timer, raf; // P: reproducción en marcha
const sw = Object.assign({ metro:true, notas:true, sube:false }, Datos.get('tk.sw', {}));
function open(id, rt) {
  halt(); Instrumentos.cierra(); const x = byId[id]; S = { x, o:defs(x), bpm:Datos.get('tk.'+id, {}).bpm || Math.max(40, best(id) || x.bpm), rt, sec:0, top:0 }; document.body.classList.add('ses');
  root.innerHTML = `<div class="tk"><div class="cab"><button class="icon" data-hm="1" aria-label="Salir">${Ico('x')}</button><h2>${esc(x.n)}</h2>${rt ? `<b class="fr" id="t-r">${rt.n+1} de ${rt.r.length}</b>` : ''}</div><p class="tip">${esc(x.g)}</p>
   ${x.o.length ? `<div class="ops2">${x.o.map(f => `<label class="f"><span>${f.n}</span><select id="t-o-${f.id}"></select></label>`).join('')}</div>` : ''}<div class="vis" id="t-v"></div><button id="t-pa" aria-expanded="false" style="margin-top:12px">Ver partitura</button><div id="t-pd" style="margin-top:12px"></div><div class="pul" id="t-p" aria-hidden="true"></div>
   <div class="tb"><button class="go" id="t-go"></button>${rt ? `<button id="t-nx">${rt.n+1 < rt.r.length ? 'Siguiente' : 'Terminar'}</button>` : ''}</div>
   <div class="bpm"><button id="t-m" aria-label="Más lento">−</button><p><b id="t-b"></b><span class="soft"> pulsos por minuto</span></p><button id="t-M" aria-label="Más rápido">+</button><input type="range" id="t-s" min="30" max="${Math.max(200, x.max+20)}" aria-label="Velocidad"></div>
   <div class="sw"><button id="w-metro">${Ico('metro')}Metrónomo</button><button id="w-notas">${Ico('sound')}Oír las notas</button><button id="w-sube">${Ico('up')}Subir sola</button>${mono() ? `<button id="w-mic">${Ico('mic')}Que me escuche</button>` : ''}</div>
   <div class="card row" style="margin-top:18px;justify-content:space-between"><p style="flex:1 1 200px" id="t-rec"></p><button id="t-ok">${Ico('ok')}Me sale limpio</button></div></div>`; scrollTo(0, 0);
  for (const f of x.o) $('t-o-'+f.id).onchange = e => { S.o[f.id] = e.target.value; halt(); store(); refresh(); };
  $('t-go').onclick = () => P ? (halt(), refresh()) : start(); $('t-m').onclick = () => setB(S.bpm-2); $('t-M').onclick = () => setB(S.bpm+2); $('t-s').oninput = e => setB(+e.target.value);
  for (const k of ['metro','notas','sube']) { const paint = () => $('w-'+k).setAttribute('aria-pressed', !!sw[k]); paint(); $('w-'+k).onclick = () => { sw[k] = !sw[k]; Datos.set('tk.sw', sw); paint(); if (k === 'sube' && sw[k]) Aviso('Subirá 4 pulsos cada 2 vueltas.'); }; }
  if ($('w-mic')) $('w-mic').onclick = () => P?.wait ? (halt(), refresh()) : listen();
  $('t-ok').onclick = () => { S.top = Math.max(S.top, S.bpm); Oido.add({ e:'inst', i:x.id, bpm:S.bpm, ok:1 }); rec(); Aviso(S.bpm >= x.max ? 'Objetivo conseguido. Prueba con otro.' : `Apuntado: ${S.bpm}. Prueba ahora a ${S.bpm+4}.`); };
  if (rt) $('t-nx').onclick = () => { finish(); rt.n+1 < rt.r.length ? open(rt.r[rt.n+1], { ...rt, n:rt.n+1 }) : (home(), scrollTo(0, 0), Aviso('Rutina terminada. Buen trabajo.')); };
  refresh();
}
const mono = () => { const { ev } = build(S.x, S.o); return ev.every((n, i) => !n.ms && (!i || n.t-ev[i-1].t > .05)); };
const store = () => Datos.set('tk.'+S.x.id, { ...S.o, bpm:S.bpm });
function setB(b) { S.bpm = Math.max(30, Math.min(+$('t-s').max, Math.round(b))); if (P && !P.wait) { const now = beat(); P.t0 = Sonido.ctx().currentTime-now*60/S.bpm; P.spb = 60/S.bpm; } $('t-b').textContent = S.bpm; $('t-s').value = S.bpm; store(); }
const rec = () => { const b = best(S.x.id); $('t-rec').innerHTML = b ? `Tu mejor marca limpia es <b>${b}</b>. Objetivo: ${S.x.max}.` : `Cuando lo toques sin fallos, apúntalo. Objetivo: ${S.x.max}.`; };
function refresh() {
  Object.assign(S, build(S.x, S.o)); for (const f of S.x.o) { const e = $('t-o-'+f.id); e.innerHTML = f.v.map(v => `<option value="${esc(v[0])}">${esc(label(v[1], S.o))}</option>`).join(''); e.value = S.o[f.id]; }
  setB(S.bpm); $('t-go').innerHTML = Ico('play')+'Tocar'; if ($('w-mic')) { $('w-mic').hidden = !mono(); $('w-mic').setAttribute('aria-pressed', 'false'); } $('t-p').innerHTML = Array.from({ length:bar() }, () => '<i></i>').join(''); rec(); V = S.x.i === 'piano' ? pianoV() : guitarV(); V.at(-1, -1); parti();
}
let hojaP = null, vuelta = 0; async function parti(cambia) { // pentagrama del ejercicio
  const b = $('t-pa'), d = $('t-pd'); if (!b) return; b.onclick = () => parti(1); if (cambia) S.pa = !S.pa; b.setAttribute('aria-expanded', !!S.pa); b.textContent = S.pa ? 'Ocultar partitura' : 'Ver partitura'; const v = ++vuelta; hojaP?.fin(); hojaP = null; if (!S.pa) return void (d.innerHTML = '');
  d.innerHTML = '<div class="parti"></div>'; try { const h = await Partitura.ejercicio(d.firstChild, S.x, S.ev, S.len, bar()); if (v !== vuelta) h.fin(); else hojaP = h; } catch (e) { console.warn(e); if (v === vuelta) d.innerHTML = '<p class="soft">No se ha podido dibujar. La primera vez hace falta conexión.</p>'; }
}
const bar = () => S.x.id === 'rasgueo' && S.o.r === 'D-d-d-' ? 3 : 4;
const beat = () => (Sonido.ctx().currentTime-P.t0)/P.spb;
function start() {
  halt(); const a = Sonido.ctx(); P = { spb:60/S.bpm, t0:0, i:0, lap:0, click:-bar(), seen:-2, from:performance.now() }; P.t0 = a.currentTime+.12+bar()*P.spb; $('t-go').innerHTML = Ico('pause')+'Parar'; Sonido.musica(true); timer = setInterval(sched, 40); sched(); raf = requestAnimationFrame(frame);
}
const swing = t => S.x.swing && t%1 === .5 ? t+.16 : t;
function sched() { // programa lo que suena en los próximos 180 ms
  if (!P || P.wait) return; const a = Sonido.ctx(), lim = beat()+.18/P.spb, ins = S.x.i;
  while (P.click <= lim) { const w = P.t0+P.click*P.spb; if ((sw.metro || P.click < 0) && w > a.currentTime-.03) Sonido.click(Math.max(w, a.currentTime), mod(P.click, bar()) === 0); P.click++; }
  for (;;) { const n = S.ev[P.i], t = P.lap*S.len+swing(n.t); if (t > lim) break; const w = Math.max(P.t0+t*P.spb, a.currentTime); if (sw.notas && P.t0+t*P.spb > a.currentTime-.05) { const v = .08+.42*n.v; if (n.ms) (n.u === 'u' ? [...n.ms].reverse().slice(0, 4) : n.ms).forEach((m, k) => Sonido.at(m, ins, w+k*.012, n.mute ? .02 : n.d*P.spb, v*(n.mute ? .35 : .5))); else Sonido.at(n.m, ins, w, n.d*P.spb, v*(n.a ? .75 : 1)); }
    if (++P.i >= S.ev.length) { P.i = 0; P.lap++; if (sw.sube && P.lap%2 === 0 && S.bpm < S.x.max) setB(S.bpm+4); } }
}
function frame() { if (!P) return; if (!P.wait) { const b = beat(), l = Math.max(0, Math.floor(b/S.len)), p = b-l*S.len; let i = -1; S.ev.forEach((n, j) => { if (swing(n.t) <= p+.02) i = j; }); V.at(b < 0 ? b : p, i); const q = Math.floor(b); if (q !== P.q) { P.q = q; [...$('t-p').children].forEach((e, j) => e.classList.toggle('on', j === mod(q, bar()))); } } raf = requestAnimationFrame(frame); }
function halt() { clearInterval(timer); cancelAnimationFrame(raf); if (P) { if (S) S.sec += (performance.now()-P.from)/1000; P.mic?.close(); P.src?.disconnect(); P = null; Sonido.stop(); Sonido.musica(false); } pend++; }
function finish() { halt(); if (S && S.sec >= 10) Oido.add({ e:'inst', i:S.x.id, s:Math.round(S.sec) }); if (S) S.sec = 0; }

/* ---------- Que me escuche: espera cada nota y avanza al oírla ---------- */
let pend = 0;
async function listen() {
  halt(); refresh(); const my = pend; let h; try { h = await Sonido.mic(); } catch (e) { return Aviso(Sonido.micError(e)); } if (my !== pend || !S) return h.close();
  const a = h.ac, src = a.createMediaStreamSource(h.st), an = a.createAnalyser(), buf = new Float32Array(an.fftSize = 4096); src.connect(an); P = { wait:1, i:0, mic:h, src, from:performance.now(), t0:0 }; let hit = 0, low = 1, lvl = 0; $('w-mic').setAttribute('aria-pressed', 'true'); $('t-go').innerHTML = Ico('pause')+'Parar'; V.at(S.ev[0].t, 0); Aviso('Toca la nota marcada. Avanzo cuando la oiga.');
  timer = setInterval(() => { if (!P) return; an.getFloatTimeDomainData(buf); let r = 0; for (const v of buf) r += v*v; r = Math.sqrt(r/buf.length); low = Math.min(low*1.04, r+1e-5); const n = S.ev[P.i], old = S.ev[P.i-1], p = pitch(buf, a.sampleRate); if (!p) { hit = 0; return; }
    const m = 69+12*Math.log2(p.f/440), d = Math.abs(m-n.m), ok = d < .55 && (!old || old.m !== n.m || r > low*1.6); hit = ok ? hit+1 : 0; if (hit < 2) return; hit = 0; low = r; P.i++; if (P.i >= S.ev.length) { P.i = 0; Aviso('Vuelta completa. Otra vez.'); } V.at(S.ev[P.i].t, P.i); }, 45); raf = requestAnimationFrame(frame);
}

/* ---------- Vista de piano: notas que caen sobre el teclado ---------- */
let V = null; const svg = (w, h, s, l) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${l}">${s}</svg>`;
function pianoV() {
  const ms = S.ev.map(n => n.m); let lo = Math.min(...ms), hi = Math.max(...ms); while (!MAJ.includes(mod(lo))) lo--; while (!MAJ.includes(mod(hi))) hi++; while (hi-lo < 14) { hi++; if (hi-lo < 14) lo--; } while (!MAJ.includes(mod(lo))) lo--; while (!MAJ.includes(mod(hi))) hi++;
  const wide = $('t-v').clientWidth > 560, W = wide ? 760 : 360, H = wide ? 250 : 236, K = 92; let wh = 0; const X = {}; for (let m = lo; m <= hi; m++) if (MAJ.includes(mod(m))) X[m] = wh++; const w = W/wh, bw = w*.62; for (let m = lo; m <= hi; m++) X[m] = MAJ.includes(mod(m)) ? [X[m]*w, w] : [X[m-1][0]+w-bw/2, bw];
  const PB = wide ? 62 : 58, col = n => n.h === 'L' ? '#FFC53D' : '#B88CF5', fs = Math.min(17, bw*.95); let keys = '', bl = '';
  for (const b of [0, 1]) for (let m = lo; m <= hi; m++) if (MAJ.includes(mod(m)) === !b) keys += `<rect data-m="${m}" x="${X[m][0]+.8}" y="${H}" width="${X[m][1]-1.6}" height="${b ? K*.6 : K}" rx="4" fill="${b ? '#2B1A45' : '#fff'}" stroke="#2B1A45" stroke-width="1.3"/>`+(!b && mod(m) === 0 ? `<text x="${X[m][0]+w/2}" y="${H+K-8}" font-size="${Math.min(13, w*.62)}" text-anchor="middle" fill="#6B5A85">${nn(0)}</text>` : '');
  for (const lap of [0, 1]) for (const n of S.ev) { const t = lap*S.len+swing(n.t), h = Math.max(15, n.d*PB-3), x = X[n.m], sm = MAJ.includes(mod(n.m)) ? x[1]*.12 : 0; bl += `<g opacity="${.45+.55*n.v}"><rect x="${x[0]+sm}" y="${-t*PB-h}" width="${x[1]-2*sm}" height="${h}" rx="6" fill="${col(n)}" stroke="#2B1A45" stroke-width="1.5"/>${n.f ? `<text x="${x[0]+x[1]/2}" y="${-t*PB-4}" font-size="${Math.min(fs, 15)}" text-anchor="middle" fill="#2B1A45">${n.f}</text>` : ''}</g>`; }
  $('t-v').innerHTML = `<svg viewBox="0 0 ${W} ${H+K+2}" role="img" aria-label="Teclado con las notas del ejercicio"><clipPath id="t-c"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#t-c)"><g id="t-f">${bl}</g></g>${keys}</svg>${S.ev.some(n => n.h === 'L') && S.ev.some(n => n.h === 'R') ? '<div class="row" style="justify-content:center;gap:18px;margin-top:8px;font-weight:700;font-size:15px"><span><i style="display:inline-block;width:13px;height:13px;border-radius:4px;background:#FFC53D"></i> Izquierda</span><span><i style="display:inline-block;width:13px;height:13px;border-radius:4px;background:#B88CF5"></i> Derecha</span></div>' : ''}`;
  const F = $('t-f'), R = [...$('t-v').querySelectorAll('[data-m]')]; let old = '';
  return { at(b, i) { const p = P?.wait ? S.ev[P.i].t : b; F.setAttribute('transform', `translate(0 ${H+Math.max(p, -bar())*PB})`); const on = b < 0 && !P?.wait ? [] : P?.wait ? [S.ev[P.i]] : S.ev.filter(n => swing(n.t) <= b+.02 && swing(n.t)+n.d > b), k = on.map(n => n.m+n.h).join(); if (k === old) return; old = k; for (const r of R) { const n = on.find(n => n.m === +r.dataset.m); r.setAttribute('fill', n ? col(n) : MAJ.includes(mod(+r.dataset.m)) ? '#fff' : '#2B1A45'); } } };
}
/* ---------- Vista de guitarra: tablatura por filas y mástil o acorde ---------- */
function guitarV() {
  const wide = $('t-v').clientWidth > 560, W = wide ? 760 : 360, bb = bar(), per = wide ? bb*2 : bb, rows = Math.ceil(S.len/per), ch = !!S.ev[0].ms, H = ch ? 74 : 128, y = s => 24+(5-s)*16, x = t => 26+(t%per)*(W-40)/per;
  const row = r => { let s = ''; const N = S.ev.filter(n => n.t >= r*per-.01 && n.t < (r+1)*per-.01); if (!ch) for (let i = 0; i < 6; i++) s += `<path d="M6 ${24+i*16}H${W-6}" stroke="currentColor" opacity=".35" stroke-width="1.2"/>`;
    for (let b = 0; b <= per; b += bb) s += `<path d="M${b ? 14+b*(W-40)/per : 6} ${ch ? 14 : 24}V${ch ? 60 : 104}" stroke="currentColor" opacity=".5" stroke-width="2"/>`;
    for (const n of N) { const X = x(n.t+1e-6), i = S.ev.indexOf(n); if (ch) s += `<g data-n="${i}" opacity="${n.v < .8 ? .75 : 1}"><rect class="hl" x="${X-14}" y="8" width="28" height="58" rx="9" fill="transparent"/>${n.u === 'x' ? `<path d="M${X-7} 30l14 14m0-14l-14 14" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>` : `<path d="${n.u === 'd' ? `M${X} 16V52M${X-8} 43l8 10 8-10` : `M${X} 56V20M${X-8} 29l8-10 8 10`}" fill="none" stroke="currentColor" stroke-width="${n.v >= 1 ? 5 : 3}" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`;
      else { const pr = S.ev[i-1]; if (n.a && pr && n.t > pr.t && Math.floor(pr.t/per+1e-6) === r) s += `<path d="M${x(pr.t+1e-6)} ${y(n.s)-9}Q${(x(pr.t+1e-6)+X)/2} ${y(n.s)-19} ${X} ${y(n.s)-9}" fill="none" stroke="var(--link)" stroke-width="2"/><text x="${(x(pr.t+1e-6)+X)/2}" y="${y(n.s)-(n.s === 5 ? 15 : 14)}" font-size="11" text-anchor="middle" fill="var(--link)">${n.a}</text>`;
        const w = String(n.fr).length*7+7; s += `<g data-n="${i}"><rect class="hl" x="${X-w/2-1}" y="${y(n.s)-9}" width="${w+2}" height="18" rx="6" fill="var(--card)"/><text x="${X}" y="${y(n.s)+5}" font-size="${n.v >= .9 && S.x.c === 'Dinámica' ? 16 : 14}" opacity="${S.x.c === 'Dinámica' ? .45+.55*n.v : 1}" text-anchor="middle" fill="currentColor">${n.fr}</text></g>`; const lab = n.pm || (n.u === 'd' ? '⊓' : n.u === 'u' ? 'V' : ''); if (lab) s += `<text x="${X}" y="122" font-size="12" text-anchor="middle" fill="currentColor" opacity=".7">${lab}</text>`; } } return s; };
  const cards = ch || S.ev[0].frs; let neck = '';
  if (!cards) { const D = new Map(); for (const n of S.ev) D.set(n.s+'-'+n.fr, n); const fr = [...D.values()].map(n => n.fr), a = Math.max(0, Math.min(...fr)-1), z = Math.max(a+5, Math.max(...fr)), nW = (W-30)/(z-a), ny = s => 14+(5-s)*20; let s = '';
    for (let i = 0; i < 6; i++) s += `<path d="M24 ${14+i*20}H${W-6}" stroke="currentColor" opacity=".45" stroke-width="${1+i*.35}"/>`; for (let f = a; f <= z; f++) s += `<path d="M${24+(f-a)*nW} 14V114" stroke="currentColor" opacity="${f ? .45 : 1}" stroke-width="${f ? 1.5 : 5}"/>`+(f > a ? `<text x="${24+(f-a-.5)*nW}" y="141" font-size="13" text-anchor="middle" fill="currentColor" opacity=".75">${f}</text>` : '');
    for (const n of D.values()) { const cx = n.fr ? 24+(n.fr-a-.5)*nW : 12; s += `<g data-d="${n.s}-${n.fr}"><circle cx="${cx}" cy="${ny(n.s)}" r="9.500" fill="${n.root ? '#FFC53D' : '#B88CF5'}" stroke="#2B1A45" stroke-width="1.500"/><text x="${cx}" y="${ny(n.s)+4.500}" font-size="12.500" text-anchor="middle" fill="#2B1A45">${n.f || ''}</text></g>`; } neck = `<div style="margin-top:10px">${svg(W, 146, s, 'Mástil con las notas y los dedos')}</div>`; }
  $('t-v').innerHTML = `${cards ? '<div class="marc" id="t-k"></div>' : ''}<div id="t-t"></div>${neck}`; let cr = -1, cn0 = -1, ci = -2; const dots = [...$('t-v').querySelectorAll('[data-d]')];
  const face = i => { if (!cards) return; const n = S.ev[Math.max(0, i)], j = S.ev.findIndex((e, k) => k > i && e.n !== n.n), nx = S.ev[j < 0 ? 0 : j], k = n.n+'|'+nx.n; if (cn0 === k) return; cn0 = k; const c = e => `${esc(cn(e.n))}${Canciones.fret({ f:e.frs }, e.n)}`; $('t-k').innerHTML = `<div><small>Ahora</small>${c(n)}</div><div><small>Después</small>${c(nx)}</div>`; };
  return { at(b, i) { const j = Math.max(0, i), r = Math.floor((S.ev[j].t+1e-6)/per); if (r !== cr) { cr = r; ci = -2; $('t-t').innerHTML = svg(W, H, row(r), 'Tablatura')+(rows > 1 ? `<div style="opacity:.45">${svg(W, H, row((r+1)%rows), 'Fila siguiente')}</div>` : ''); }
    if (i === ci) return; ci = i; face(i); $('t-t').querySelectorAll('.hl').forEach(e => e.setAttribute('fill', ch ? 'transparent' : 'var(--card)')); $('t-t').querySelectorAll('[data-n] text').forEach(e => e.setAttribute('fill', 'currentColor')); const g = i >= 0 && $('t-t').querySelector(`[data-n="${i}"]`); if (g) { g.querySelector('.hl').setAttribute('fill', ch ? 'var(--suave)' : '#B88CF5'); g.querySelector('text')?.setAttribute('fill', '#2B1A45'); }
    const n = i >= 0 ? S.ev[i] : null; for (const d of dots) { const c = d.firstChild, on = n && d.dataset.d === n.s+'-'+n.fr; c.setAttribute('r', on ? 13 : 9.5); c.setAttribute('stroke-width', on ? 4 : 1.5); } } };
}
addEventListener('keydown', e => { if (!S || root.hidden || /SELECT|INPUT|BUTTON/.test(e.target.tagName)) return; if (e.key === ' ') { e.preventDefault(); $('t-go').click(); } });
Curso.alSalir(home); Mastil.alSalir(home);
return { show() { if (!Curso.entra() && !Mastil.entra() && !S) home(); }, hide() { Curso.cierra(); Mastil.cierra(); if (S) { finish(); S = null; } else halt(); root.innerHTML = ''; }, EX, build, defs, box };
})();
