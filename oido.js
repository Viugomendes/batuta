// Apartado Oído: ejercicios, ruta de lecciones, repaso espaciado y racha
const Oido = (() => {
const $ = i => document.getElementById(i), mod = (a, n = 12) => ((a%n)+n)%n, R = n => Math.floor(Math.random()*n), pick = a => a[R(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length-1; i > 0; i--) { const j = R(i+1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';');

/* ---------- Teoría ---------- */
const N = { es: [['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'],['Do','Reb','Re','Mib','Mi','Fa','Solb','Sol','Lab','La','Sib','Si']], en: [['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']] };
const nn = (p, key = 0, minor) => N[Datos.get('opt', {}).nota === 'en' ? 'en' : 'es'][[5,10,3,8,1].includes(mod(key+(minor ? 3 : 0))) ? 1 : 0][mod(p)];
const KEYS = [0,2,4,5,7,9,10,3,8,11], MAJ = [0,2,4,5,7,9,11];
const G = { I:[0,''], ii:[2,'m'], iii:[4,'m'], IV:[5,''], V:[7,''], V7:[7,'7'], vi:[9,'m'], 'vii°':[11,'dim'], i:[0,'m'], iv:[5,'m'], v:[7,'m'], '♭III':[3,''], '♭VI':[8,''], '♭VII':[10,''] };
const ROM = ['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'];
const gr = g => G[g] || (() => { const l = g.replace(/°$/, ''), up = l.replace(/[iv]+/, x => x.toUpperCase()); return [ROM.indexOf(up), g.endsWith('°') ? 'dim' : l !== up ? 'm' : '']; })();
const roman = (semi, q) => { const r = ROM[mod(semi)]; return q === 'dim' ? r.toLowerCase()+'°' : q === 'm' ? r.toLowerCase() : r; };
const chN = (g, k, minor) => { const [s, q] = gr(g); return nn(k+s, k, minor)+(q === 'dim' ? 'dim' : q); };
const DEG = { '1':'reposo, la casa', '2':'de paso: tira hacia el 1 o el 3', '3':'estable y luminoso', '4':'se inclina hacia el 3', '5':'firme y abierto', '6':'cálido, algo melancólico', '7':'muy tenso, pide subir al 1' };
const FEEL = { I:'es la casa, llegada y estabilidad', ii:'pone en marcha y prepara el V', IV:'se abre y se aleja de casa', V:'crea tensión y pide volver al I', V7:'es el V con más tensión todavía', 'vii°':'es inestable y urgente, empuja al I', vi:'es un reposo más triste', iii:'es suave y ambiguo' };
const INT = { 1:'2ª menor', 2:'2ª mayor', 3:'3ª menor', 4:'3ª mayor', 5:'4ª justa', 6:'Tritono', 7:'5ª justa', 8:'6ª menor', 9:'6ª mayor', 10:'7ª menor', 11:'7ª mayor', 12:'Octava' };
const INTD = { 1:'muy pegadas, tensas', 2:'un paso normal de escala', 3:'oscura, el arranque del acorde menor', 4:'clara, el arranque del acorde mayor', 5:'abierta, como una llamada', 6:'inquieta, pide moverse', 7:'hueca y firme', 8:'amplia y algo dramática', 9:'amplia y dulce', 10:'abierta y sin resolver', 11:'muy tensa, a un paso de la octava', 12:'la misma nota, más aguda' };
const QL = { '':'Mayor', m:'Menor', dim:'Disminuido', aug:'Aumentado', '7':'Séptima', maj7:'Séptima mayor', m7:'Menor séptima', sus4:'Sus4', sus2:'Sus2' };
const QD = { '':'claro y estable', m:'más oscuro', dim:'encogido y tenso', aug:'estirado, flota', '7':'con ganas de resolver', maj7:'suave y brillante', m7:'oscuro pero blando', sus4:'suspendido, espera bajar', sus2:'abierto, ni mayor ni menor' };
const CAD = { aut:['Auténtica (V–I)', ['I','IV','V','I'], 'cierra del todo'], pla:['Plagal (IV–I)', ['I','V','IV','I'], 'cierra con suavidad, el «amén»'], rot:['Rota (V–vi)', ['I','IV','V','vi'], 'parece que cierra y se desvía'], sem:['Semicadencia (acaba en V)', ['I','vi','IV','V'], 'se queda con la pregunta en el aire'] };

/* ---------- Sonido musical ---------- */
const bass = p => 40+mod(p-4), chord = (k, g, minor) => { const [s, q] = gr(g), pcs = Q[q][0].map(i => mod(k+s+i)), o = [bass(k+s)]; for (let m = 55; m < 67; m++) if (pcs.includes(m%12)) o.push(m); return o; };
const seq = (k, gs, step = .85, t = 0, loud) => gs.flatMap((g, i) => { const c = chord(k, g); return loud ? [[t+i*step, [c[0]], step*.98, .95],[t+i*step, c.slice(1), step*.98, .4]] : [[t+i*step, c, step*(i === gs.length-1 ? 1.5 : .98), .8]]; });
const cad = (k, minor) => seq(k, minor ? ['i','iv','V','i'] : ['I','IV','V','I'], .55), CT = 2.75;
const tonic = k => 55+mod(k-7); // Do central aprox.
const line = (ms, step = .5, t = 0) => ms.map((m, i) => [t+i*step, [m], i === ms.length-1 ? 1.3 : step*.96]);
const degM = (k, d) => tonic(k)+MAJ[d-1];
const settle = (k, d) => { const T = tonic(k), p = { 1:[1], 2:[2,1], 3:[3,2,1], 4:[4,3,2,1], 5:[5,6,7,8], 6:[6,7,8], 7:[7,8] }[d]; return line(p.map(x => x === 8 ? T+12 : degM(k, x)), .42); };
const near = (all, ans, n) => { const o = shuffle([...new Set(all)].filter(x => x !== ans)).slice(0, n-1); return shuffle([ans, ...o]); };

/* ---------- Ejercicios ----------
   gen(item, c) devuelve una pregunta en datos planos: p enunciado, play sonido, o opciones [[valor, texto]], a respuesta,
   why explicación, op sonido de cada opción, hear si las opciones se escuchan, after sonido al responder */
const PROGS = ['I-V-vi-IV','I-IV-V-I','vi-IV-I-V','I-vi-IV-V','ii-V-I-I','I-V-IV-V','I-IV-vi-V','I-iii-IV-V','I-V-vi-iii'];
const word = { sube:'Sube', baja:'Baja', igual:'Es igual' };
const EX = {
  dir: { n:'Sube o baja', items:['sube','baja','igual'], sets:[['Fácil',['sube','baja'],{ d:12 }],['Media',['sube','baja','igual'],{ d:4 }],['Difícil',['sube','baja','igual'],{ d:1 }]], lab:x => word[x],
    gen(x, c) { const a = 57+R(14), d = 1+R(c.d || 4), b = a+(x === 'sube' ? d : x === 'baja' ? -d : 0); return { p:c.pool.includes('igual') ? 'La segunda nota, ¿sube, baja o es igual?' : 'La segunda nota, ¿sube o baja?', play:line([a, b], .75), o:c.pool.map(v => [v, word[v]]), a:x, why: x === 'igual' ? 'Eran la misma nota.' : `${word[x]} ${d} semitono${d > 1 ? 's' : ''}.` }; } },
  fin: { n:'¿Ha terminado?', items:['si','no'], lab:x => x === 'si' ? 'Ha terminado' : 'Se queda en el aire',
    gen(x) { const k = pick(KEYS), e = x === 'si' ? 'I' : pick(['V','IV','ii']), s = pick([['I','IV','V'],['I','vi','V'],['I','ii','V']]).concat(e); if (e === 'V') s[2] = 'IV'; return { p:'¿La música ha llegado a casa o se queda en el aire?', play:seq(k, s, .75), o:[['si','Ha llegado a casa'],['no','Se queda en el aire']], a:x, why: x === 'si' ? 'Acaba en el I, la tónica: reposo.' : `Acaba en el ${e}, que ${FEEL[e]}.`, after: x === 'no' ? seq(k, [e,'I'], .8) : null }; } },
  tonica: { n:'Nota de reposo', items:['M','m'], lab:x => x === 'M' ? 'En mayor' : 'En menor', free:1,
    gen(x, c) { const k = pick(KEYS), mi = x === 'm', T = tonic(k), sc = mi ? [0,2,3,5,7,8,11] : MAJ, w = near([sc[1], sc[3], sc[4], sc[5], sc[6]], 0, 3), op = {}; w.forEach((s, i) => op[i] = [[0, [T+s], 1.4]]);
      return { p:'Escucha y busca la nota en la que descansaría la música.', play:seq(k, mi ? ['i','iv','V','V'] : ['I','IV','V','V7'], .7), o:w.map((s, i) => [String(i), 'Nota '+'ABC'[i]]), a:String(w.indexOf(0)), hear:1, op, why:`La tónica es ${nn(k, k, mi)}: ahí la tensión desaparece.`, after:seq(k, mi ? ['V','i'] : ['V','I'], .7) }; } },
  grado: { n:'Grados', items:['1','2','3','4','5','6','7'], sets:[['1, 3 y 5',['1','3','5']],['Del 1 al 5',['1','2','3','4','5']],['Todos',['1','2','3','4','5','6','7']]], lab:x => 'Grado '+x, info:x => DEG[x], demo:x => [...cad(0), ...settle(0, +x).map(e => [e[0]+CT, ...e.slice(1)])],
    gen(x, c) { const k = pick(KEYS), m = degM(k, +x)+(c.oct && R(2) ? 12 : 0), op = {}; c.pool.forEach(d => op[d] = [[0, [degM(k, +d)], 1.3]]); return { p:'Primero suena la tonalidad y después una nota. ¿Qué grado es?', play:[...cad(k), [CT, [m], 1.6]], o:c.pool.map(d => [d, d]), a:x, op, why:`El ${x} en ${nn(k, k)} mayor es ${nn(k+MAJ[x-1], k)}: ${DEG[x]}.`, after:settle(k, +x) }; } },
  mel: { n:'Melodías cortas', items:['3','4'], lab:x => x+' notas', free:1,
    gen(x, c) { const k = pick(KEYS), pool = c.deg || [1,2,3,4,5,6,7], mk = () => { const o = [pick([1,3,5])]; while (o.length < +x) { const n = pick(pool); if (n !== o.at(-1) && Math.abs(n-o.at(-1)) < 5) o.push(n); } return o.join('-'); }, a = mk(), s = new Set([a]); while (s.size < 4) s.add(mk()); const op = {}; s.forEach(v => op[v] = line(v.split('-').map(d => degM(k, +d)), .5)); return { p:'¿Qué melodía suena después de la cadencia?', play:[...cad(k), ...line(a.split('-').map(d => degM(k, +d)), .55, CT)], o:shuffle([...s]).map(v => [v, v.replace(/-/g, ' ')]), a, op, why:`Era ${a.replace(/-/g, ' ')}, en ${nn(k, k)} mayor.` }; } },
  nota: { n:'Notas', items:['0','1','2','3','4','5','6','7','8','9','10','11'], sets:[['Do a Sol',['0','2','4','5','7']],['Teclas blancas',['0','2','4','5','7','9','11']],['Las doce',['0','1','2','3','4','5','6','7','8','9','10','11']]], lab:x => nn(+x),
    gen(x, c) { const op = {}; c.pool.forEach(p => op[p] = [[0, [60], .7],[.75, [60+ +p], 1.3]]); return { p:`Primero suena ${nn(0)} y después otra nota. Tócala en el piano.`, play:[[0, [60], .9],[1.1, [60+ +x], 1.6]], o:c.pool.map(p => [p, nn(+p)]), a:x, op, keys:1, why:`Era ${nn(+x)}${INT[x] ? ', una '+INT[x].toLowerCase().replace('tritono', 'distancia de tritono')+' sobre '+nn(0) : ', la misma nota'}.` }; } },
  int: { n:'Intervalos', items:Object.keys(INT).flatMap(i => [i+'a', i+'d', i+'h']), sets:[['Hacia arriba',Object.keys(INT).map(i => i+'a')],['Hacia abajo',Object.keys(INT).map(i => i+'d')],['A la vez',Object.keys(INT).map(i => i+'h')]], lab:x => INT[parseInt(x)]+{ a:' ↑', d:' ↓', h:' juntas' }[x.at(-1)], info:x => INTD[parseInt(x)], demo:x => EX.int.snd(57, x),
    snd(b, x) { const n = parseInt(x), k = x.at(-1); return k === 'h' ? [[0, [b, b+n], 1.8]] : line(k === 'a' ? [b, b+n] : [b+n, b], .75); },
    gen(x, c) { const b = 52+R(14), k = x.at(-1), n = parseInt(x), o = [...new Set(c.pool.filter(y => y.at(-1) === k))].sort((p, q) => parseInt(p)-parseInt(q)), op = {}; o.forEach(y => op[y] = EX.int.snd(b, y)); return { p: k === 'h' ? '¿Qué distancia hay entre las dos notas que suenan juntas?' : `¿Qué intervalo es, hacia ${k === 'a' ? 'arriba' : 'abajo'}?`, play:EX.int.snd(b, x), o:o.map(y => [y, INT[parseInt(y)]]), a:x, op, why:`${INT[n]}: ${n} semitono${n > 1 ? 's' : ''}, de ${nn(b)} a ${nn(b+n)}. Suena ${INTD[n]}.` }; } },
  ac: { n:'Tipos de acorde', items:Object.keys(QL), sets:[['Mayor y menor',['','m']],['Tríadas',['','m','dim','aug']],['Con séptimas',['','m','7','maj7','m7']],['Todos',Object.keys(QL)]], lab:x => QL[x], info:x => QD[x], demo:x => EX.ac.snd(53, x),
    snd(r, q) { const c = Q[q][0].map(i => r+i); return [...line(c, .28), [c.length*.28+.35, c, 1.9]]; },
    gen(x, c) { const r = 50+R(13), op = {}; c.pool.forEach(q => op[q] = EX.ac.snd(r, q)); return { p:'¿Qué tipo de acorde es?', play:[[0, Q[x][0].map(i => r+i), 2.2]], o:c.pool.map(q => [q, QL[q]]), a:x, op, why:`${nn(r)}${x}, ${QL[x].toLowerCase()}: ${QD[x]}. Notas: ${Q[x][0].map(i => nn(r+i)).join(', ')}.`, after:EX.ac.snd(r, x) }; } },
  inv: { n:'Inversiones', items:['0','1','2'], lab:x => ['Estado fundamental','1ª inversión','2ª inversión'][x], info:x => ['abajo está la fundamental: firme','abajo está la 3ª: más ligera','abajo está la 5ª: parece esperar'][x], demo:x => EX.inv.snd(53, '', +x),
    snd(r, q, i) { const c = Q[q][0].map(n => r+n); for (let k = 0; k < i; k++) c.push(c.shift()+12); return [[0, c, 1.5],[1.7, [c[0]], 1.2]]; },
    gen(x) { const r = 50+R(9), q = pick(['','m']), op = {}; for (const i of '012') op[i] = EX.inv.snd(r, q, +i); return { p:'Fíjate en la nota más grave. ¿En qué posición está el acorde?', play:[op[x][0]], o:['0','1','2'].map(i => [i, EX.inv.lab(i)]), a:x, op, why:`${EX.inv.lab(x)}: ${EX.inv.info(x)}.`, after:op[x] }; } },
  vdei: { n:'¿Cuál es el V?', items:['ii','iii','IV','V','vi'], sets:[['IV y V',['IV','V']],['Todos',['ii','iii','IV','V','vi']]], lab:x => 'El '+x,
    gen(x, c) { const k = pick(KEYS), nm = g => chN(g, k), extra = [chN('V', k+7), chN('IV', k+5)], os = new Set([nm(x), ...shuffle(['ii','iii','IV','V','vi'].filter(g => gr(g)[1] === gr(x)[1] && g !== x).map(nm).concat(extra))]); const s = gr(x)[0], down = x === 'IV' ? 'una 4ª por encima' : x === 'V' ? 'una 5ª por encima' : `en el grado ${{ ii:2, iii:3, vi:6 }[x]} de la escala, y es menor`; return { p:`Si el I es ${nn(k, k)}, ¿cuál es el ${x}?`, play:seq(k, ['I', x, 'I'], 1), o:shuffle([...os].slice(0, 4)).map(v => [v, v]), a:nm(x), why:`El ${x} de ${nn(k, k)} es ${nm(x)}, ${down}. ${FEEL[x][0].toUpperCase()+FEEL[x].slice(1)}.`, after:seq(k, ['I', x, 'I'], 1) }; } },
  oyeg: { n:'Encuentra el grado', items:['ii','IV','V','vi'], sets:[['IV y V',['IV','V']],['Todos',['ii','IV','V','vi']]], lab:x => 'Encontrar el '+x,
    gen(x) { const k = pick(KEYS), w = near(['ii','IV','V','vi'], x, 3), op = {}; w.forEach((g, i) => op[i] = seq(k, ['I', g], .9)); return { p:`Suena el I. ¿Cuál de estos es el ${x}?`, play:[[0, chord(k, 'I'), 1.6, .8]], o:w.map((g, i) => [String(i), 'Acorde '+'ABC'[i]]), a:String(w.indexOf(x)), hear:1, op, why:`El ${x} ${FEEL[x]}. En orden sonaban ${w.join(', ')}.`, after:seq(k, ['I', x, 'I'], .9) }; } },
  func: { n:'Reposo o tensión', items:['I','ii','IV','V','V7','vii°'], sets:[['I y V',['I','V']],['Todos',['I','ii','IV','V','V7','vii°']]], lab:x => 'El '+x, info:x => FEEL[x], demo:x => seq(0, ['I', x, 'I'], 1),
    gen(x, c) { const k = pick(KEYS), F = { I:'r', ii:'m', IV:'m', V:'t', V7:'t', 'vii°':'t' }, all = [['r','Reposo'],['m','Movimiento'],['t','Tensión']], o = all.filter(v => c.pool.some(p => F[p] === v[0])); return { p:'Después de la cadencia suena un acorde. ¿Qué hace en esta tonalidad?', play:[...cad(k), [CT, chord(k, x), 2, .8]], o, a:F[x], why:`Era el ${x} (${chN(x, k)}): ${FEEL[x]}.`, after:x === 'I' ? null : seq(k, [x, ...(F[x] === 'm' ? ['V'] : []), 'I'], .85) }; } },
  gac: { n:'Acordes de la tonalidad', items:['I','ii','iii','IV','V','vi'], sets:[['I, IV y V',['I','IV','V']],['Con el vi',['I','IV','V','vi']],['Todos',['I','ii','iii','IV','V','vi']]], lab:x => x, info:x => FEEL[x], demo:x => seq(0, ['I', x, 'I'], 1),
    gen(x, c) { const k = c.key ?? pick(KEYS), mi = c.minor, op = {}; c.pool.forEach(g => op[g] = [[0, chord(k, g), 1.6, .8]]); return { p:c.key != null ? `Estás en ${nn(k, k, mi)} ${mi ? 'menor' : 'mayor'}. ¿Qué acorde de la canción suena al final?` : '¿Qué grado es el último acorde?', play:[...cad(k, mi), [CT, chord(k, x), 2, .8]], o:c.pool.map(g => [g, c.key != null ? `${g} (${chN(g, k, mi)})` : g]), a:x, op, why:`Era el ${x}, ${chN(x, k, mi)}${FEEL[x] && !mi ? ', que '+FEEL[x] : ''}.`, after:seq(k, [x, mi ? 'i' : 'I'], .9) }; } },
  cadn: { n:'Cadencias', items:Object.keys(CAD), lab:x => CAD[x][0], info:x => CAD[x][2], demo:x => seq(0, CAD[x][1], .8),
    gen(x) { const k = pick(KEYS), op = {}; for (const c in CAD) op[c] = seq(k, CAD[c][1], .8); return { p:'¿Cómo termina la frase?', play:op[x], o:Object.keys(CAD).map(c => [c, CAD[c][0]]), a:x, op, why:`${CAD[x][0]}: ${CAD[x][2]}.` }; } },
  prog: { n:'Progresiones', items:PROGS, sets:[['Cuatro básicas',PROGS.slice(0,4)],['Todas',PROGS]], lab:x => x.replace(/-/g, ' '),
    gen(x, c) { const k = c.key ?? pick(KEYS), op = {}, o = near(c.pool.length > 3 ? c.pool : PROGS, x, 4); o.forEach(p => op[p] = seq(k, p.split('-'), .9)); return { p:'¿Qué progresión es?', play:op[x], o:o.map(p => [p, p.replace(/-/g, ' ')]), a:x, op, why:`En ${nn(k, k)}: ${x.split('-').map(g => chN(g, k)).join(', ')}.` }; } },
  falta: { n:'El acorde que falta', items:PROGS, lab:x => x.replace(/-/g, ' '),
    gen(x) { const k = pick(KEYS), g = x.split('-'), i = 1+R(3), o = near(['I','ii','IV','V','vi','iii'], g[i], 4), op = {}; o.forEach(v => op[v] = seq(k, g.map((y, j) => j === i ? v : y), .9)); return { p:`¿Qué falta?  ${g.map((v, j) => j === i ? '?' : v).join('  ')}`, play:seq(k, g, .9), o:o.map(v => [v, v]), a:g[i], op, why:`Era ${x.replace(/-/g, ' ')}. En ${nn(k, k)}, ${chN(g[i], k)}.` }; } },
  bajo: { n:'Seguir el bajo', items:PROGS, lab:x => x.replace(/-/g, ' '),
    gen(x) { const k = pick(KEYS), B = p => p.split('-').map(g => ({ I:1, ii:2, iii:3, IV:4, V:5, vi:6 })[g]).join(' '), o = near(PROGS, x, 4), op = {}; o.forEach(p => op[p] = seq(k, p.split('-'), .9, 0, 1)); return { p:'Sigue solo la nota más grave. ¿Por qué grados pasa el bajo?', play:op[x], o:o.map(p => [p, B(p)]), a:x, op, why:`El bajo hace ${B(x)}: por eso los acordes son ${x.replace(/-/g, ' ')}.` }; } },
  modo: { n:'Mayor o menor', items:['M','m'], lab:x => x === 'M' ? 'Tonalidad mayor' : 'Tonalidad menor', info:x => x === 'M' ? 'la 3ª de la escala es mayor: más clara' : 'la 3ª de la escala es menor: más oscura', demo:x => cad(0, x === 'm'),
    gen(x) { const k = pick(KEYS), s = x === 'M' ? pick([['I','vi','IV','V','I'],['I','IV','ii','V','I']]) : pick([['i','♭VI','iv','V','i'],['i','♭VII','♭VI','V','i']]); return { p:'¿La tonalidad es mayor o menor?', play:seq(k, s, .75), o:[['M','Mayor'],['m','Menor']], a:x, why:`Estaba en ${nn(k, k, x === 'm')} ${x === 'M' ? 'mayor' : 'menor'}. Escucha el acorde de reposo.`, after:[[0, chord(k, x === 'M' ? 'I' : 'i'), 2]] }; } },
  modu: { n:'¿Cambia de tono?', items:['si','no'], lab:x => x === 'si' ? 'Cambia de tono' : 'Se queda',
    gen(x) { const k = pick(KEYS), d = pick([2,3,5,7]), k2 = k+(x === 'si' ? d : 0); return { p:'La segunda frase, ¿está en el mismo tono que la primera?', play:[...seq(k, ['I','IV','V','I'], .65), ...seq(k2, pick([['I','IV','V','I'],['I','ii','V','I']]), .65, 3.2)], o:[['no','En el mismo'],['si','Ha cambiado']], a:x, why: x === 'si' ? `Pasa de ${nn(k, k)} a ${nn(k2, k2)}: la casa se ha movido.` : `Las dos están en ${nn(k, k)}.`, after:[[0, chord(k, 'I'), 1.1],[1.3, chord(k2, 'I'), 1.6]] }; } },
  ton: { n:'¿En qué tono está?', items:['0','2','4','5','7','9','11'], sets:[['Do, Fa y Sol',['0','5','7']],['Naturales',['0','2','4','5','7','9','11']]], lab:x => nn(+x)+' mayor',
    gen(x, c) { const k = +x, o = near(c.pool, x, 4).sort((a, b) => a-b), op = {}; o.forEach(v => op[v] = [[0, [60], .7],...seq(+v, ['I','IV','V','I'], .6, 1)]); return { p:`Primero suena la nota ${nn(0)} como referencia. ¿En qué tonalidad está la música?`, play:[[0, [60], 1],...seq(k, ['I','IV','V','I'], .75, 1.3)], o:o.map(v => [v, nn(+v, +v)+' mayor']), a:x, op, why:`${nn(k, k)} mayor. Canta la nota de reposo y mide su distancia a ${nn(0)}.`, after:[[0, [60], .9],[1, [tonic(k)], 1.4]] }; } },
  alta: { n:'¿Alta o baja?', items:['alta','baja','ok'], sets:[['Fácil',['alta','baja'],{ c:45 }],['Media',['alta','baja','ok'],{ c:25 }],['Difícil',['alta','baja','ok'],{ c:12 }]], lab:x => ({ alta:'Alta', baja:'Baja', ok:'Afinada' })[x], inst:'guitarra',
    gen(x, c) { const m = pick([45,50,55,59]), d = Math.round((c.c || 25)*(1+Math.random()*.4))*(x === 'alta' ? 1 : x === 'baja' ? -1 : 0); return { p:'Suena la cuerda de referencia y después la tuya. ¿Cómo está la tuya?', play:[[0, [m], 1.3],[1.45, [m+d/100], 1.6]], o:c.pool.map(v => [v, EX.alta.lab(v)]), a:x, why: d ? `Estaba ${Math.abs(d)} centésimas ${d > 0 ? 'alta: habría que aflojar' : 'baja: habría que apretar'}.` : 'Estaba clavada.', after:[[0, [m, m+d/100], 2.8]] }; } },
  afi: { n:'Afinar girando la clavija', items:['8','5','3'], sets:[['Fácil',['8']],['Media',['5']],['Difícil',['3']]], lab:x => `Margen de ${x} centésimas`, inst:'guitarra',
    gen(x, c) { const T = [40,45,50,55,59,64], s = c.str ?? R(6), NM = ['6ª','5ª','4ª','3ª','2ª','1ª'], start = (12+R(50))*(R(2) ? 1 : -1); return { p: c.str == null ? 'Gira la clavija hasta que las dos cuerdas suenen como una sola.' : `Afina la ${NM[s]} cuerda. Suena a la vez que la ${NM[s-1]} pisada en el traste ${s === 4 ? 4 : 5}: tienen que dar la misma nota.`, tune:{ m:T[s], start, tol:+x }, a:'ok', play:[], why:'' }; } }
};

/* ---------- Ruta ---------- */
const PR3 = PROGS.slice(0, 6), AR = (...n) => n.map(i => i+'a'), DN = (...n) => n.map(i => i+'d'), HA = (...n) => n.map(i => i+'h');
const U = [ // lección: [título, [[ejercicio, reserva, contexto], ...], elementos que se presentan]
  ['Tónica', 'Subir, bajar y volver a casa', [['Sube o baja', [['dir',['sube','baja'],{ d:12 }]]], ['Más cerca', [['dir',['sube','baja','igual'],{ d:3 }]]], ['¿Ha acabado?', [['fin']]], ['La nota de reposo', [['tonica',['M']]]]]],
  ['Grados', 'Cada nota según su sitio en la escala', [['1, 3 y 5', [['grado',['1','3','5']]], ['1','3','5']], ['El 2 y el 7', [['grado',['1','2','3','5','7']]], ['2','7']], ['El 4 y el 6', [['grado',['1','2','3','4','5','6','7']]], ['4','6']], ['Melodías', [['mel',['3'],{ deg:[1,2,3,4,5] }]]], ['Notas desde Do', [['nota',['0','2','4','5','7','9','11']]]], ['Mezcla', [['grado',null,{ oct:1 }],['mel',['3','4']]]]]],
  ['Intervalos', 'La distancia entre dos notas', [['Los abiertos', [['int',AR(5,7,12)]], AR(5,7,12)], ['Terceras', [['int',AR(3,4,7,12)]], AR(3,4)], ['Segundas', [['int',AR(1,2,3,4,5)]], AR(1,2)], ['Los anchos', [['int',AR(6,7,8,9,10,11,12)]], AR(6,8,9,10,11)], ['Hacia abajo', [['int',DN(2,3,4,5,7,12)]], DN(3,4,5,7)], ['A la vez', [['int',HA(3,4,5,6,7,12)]], HA(3,4,5,6,7)]]],
  ['Acordes', 'El color de cada tipo', [['Mayor y menor', [['ac',['','m']]], ['','m']], ['Tensos', [['ac',['','m','dim','aug']]], ['dim','aug']], ['Séptimas', [['ac',['','m','7','maj7','m7']]], ['7','maj7','m7']], ['Sus', [['ac',['','m','sus4','sus2']]], ['sus4','sus2']], ['Inversiones', [['inv']], ['0','1','2']], ['Mezcla', [['ac'],['inv']]]]],
  ['Función', 'Qué hace cada grado', [['El IV y el V', [['vdei',['IV','V']]]], ['Reposo o tensión', [['func',['I','V']]], ['I','V']], ['Movimiento', [['func',['I','IV','ii','V','V7']]], ['IV','ii','V7']], ['Encuéntralo', [['oyeg',['IV','V']]]], ['Todos los grados', [['vdei'],['oyeg']]], ['Cadencias', [['cadn']], ['aut','pla','rot','sem']]]],
  ['Progresiones', 'Varios acordes seguidos', [['I, IV y V', [['gac',['I','IV','V']]], ['I','IV','V']], ['Llegan vi y ii', [['gac',['I','ii','IV','V','vi']]], ['vi','ii']], ['El bajo', [['bajo',PR3]]], ['El que falta', [['falta',PR3]]], ['Completas', [['prog',PR3]]], ['Mezcla', [['prog'],['falta'],['gac']]]]],
  ['Tonalidades', 'Dónde está la casa', [['Mayor o menor', [['modo']], ['M','m']], ['La casa, en menor', [['tonica',['M','m']]]], ['¿Se ha movido?', [['modu']]], ['Do, Fa o Sol', [['ton',['0','5','7']]]], ['¿Qué tono es?', [['ton']]]]],
  ['Afinar de oído', 'Abierta desde el primer día', [['¿Alta o baja?', [['alta',['alta','baja'],{ c:40 }]]], ['Más fino', [['alta',['alta','baja','ok'],{ c:18 }]]], ['Iguala', [['afi',['8']]]], ['Oído fino', [['afi',['4']]]], ['La guitarra entera', 'guitar']]]
];
const LV = [null, [['fin']], [['grado']], [['int',AR(2,3,4,5,7,12)]], [['ac',['','m','dim','7','maj7']]], [['vdei'],['oyeg']], [['prog',PR3]], [['ton']]]; // prueba de nivel

function make(e, item, c = {}) { const x = EX[e], pool = c.pool || x.items; const q = x.gen(item, { ...c, pool: pool.includes(item) ? pool : [...pool, item] }); return { e, i:item, inst:x.inst, c:{ ...c, pool:c.pool || undefined }, ...q }; }
function fromSpecs(specs, n) {
  const w = weights(), out = []; let lastK = '';
  for (let k = 0; k < n; k++) { const [e, pool, c] = specs[k%specs.length], its = pool || EX[e].items, W = its.map(i => (w[e+'|'+i] || 1)*(e+'|'+i === lastK && its.length > 2 ? .15 : 1)); let r = Math.random()*W.reduce((a, b) => a+b), j = 0; while ((r -= W[j]) > 0 && j < its.length-1) j++; lastK = e+'|'+its[j]; out.push(make(e, its[j], { ...c, pool:its })); }
  return out;
}

/* ---------- Progreso: un registro al que solo se añade ----------
   Racha, puntos, lecciones y repaso se calculan siempre desde aquí, para poder fusionar dispositivos sin perder nada */
let log = Datos.get('intentos', []);
const uid = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)+Math.random().toString(36).slice(2);
const add = o => { log.push({ id:uid(), t:Date.now(), ...o }); if (!Datos.set('intentos', log)) Aviso('No queda espacio para guardar tu progreso en este navegador.'); };
const day = t => { const d = new Date(t); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const tries = () => log.filter(x => EX[x.e]);
const back = (n, t = Date.now()) => { const d = new Date(t); d.setHours(12,0,0,0); d.setDate(d.getDate()-n); return +d; };
const goal = () => Datos.get('meta', 20);
function streak() { const c = {}; for (const x of tries()) { const d = day(x.t); c[d] = (c[d] || 0)+1; } for (const x of log) if (x.e === 'inst' && x.s) { const d = day(x.t); c[d] = (c[d] || 0)+Math.floor(x.s/12); } const ok = n => (c[day(back(n))] || 0) >= 10; let n = 0, i = ok(0) ? 0 : 1; while (ok(i)) { n++; i++; } return { n, today:c[day(Date.now())] || 0, week:[6,5,4,3,2,1,0].map(k => [new Date(back(k)).toLocaleDateString('es-ES', { weekday:'narrow' }), ok(k)]) }; }
const points = () => log.reduce((a, x) => a+(x.e === 'inst' && x.s ? Math.floor(x.s/6) : 0), 0)+tries().reduce((a, x) => a+(x.ok ? 10 : 2), 0);
const lessons = () => { const o = {}; for (const x of log) if (x.e === 'leccion') { const l = o[x.i] ||= { ok:false, top:new Set() }; if (x.ok) l.ok = true; if (x.n >= 90) l.top.add(day(x.t)); } return o; };
const level = () => log.reduce((a, x) => x.e === 'nivel' ? Math.max(a, x.n) : a, 0);
function weights() { const h = {}; for (const x of tries()) (h[x.e+'|'+x.i] ||= []).push(x.ok); const w = {}; for (const k in h) { const l = h[k].slice(-6); w[k] = 1+2.5*l.filter(o => !o).length/l.length; } return w; }
const GAP = [1,3,7,14,30];
function due() { // elementos fallados alguna vez que ya toca repasar
  const s = {}; for (const x of tries()) { const k = x.e+'|'+x.i; if (!x.ok) s[k] = { e:x.e, i:x.i, c:x.c, b:0, t:x.t }; else if (s[k] && day(x.t) !== day(s[k].t)) { s[k].b++; s[k].t = x.t; } }
  const today = day(Date.now()); return Object.values(s).filter(x => x.b < GAP.length && (x.c || EX[x.e].items.includes(x.i)) && day(back(-GAP[x.b], x.t)) <= today).sort((a, b) => a.t-b.t); }
const unitDone = (u, L) => U[u][2].every((_, l) => L[u+'.'+l]?.ok);
const isOpen = (u, l, L, lv) => u === 7 || u < lv || ((u === 0 || u <= lv || unitDone(u-1, L)) && (l === 0 || L[u+'.'+(l-1)]?.ok)) || !!L[u+'.'+l]?.ok;
function nextUp() { // primero, seguir donde estabas: la última lección si no salió, o la siguiente de su bloque
  const L = lessons(), lv = level(), z = log.filter(x => x.e === 'leccion').pop(), [a, b] = z ? z.i.split('.').map(Number) : [];
  if (U[a]?.[2][b] && a >= Math.min(lv, 6)) for (let l = b; l < U[a][2].length; l++) if (!L[a+'.'+l]?.ok && isOpen(a, l, L, lv)) return [a, l];
  for (let u = Math.min(lv, 6); u < 8; u++) for (let l = 0; l < U[u][2].length; l++) if (!L[u+'.'+l]?.ok) return [u, l]; for (let u = 0; u < 8; u++) for (let l = 0; l < U[u][2].length; l++) if (!L[u+'.'+l]?.ok) return [u, l]; return null; }

/* ---------- Pantallas ---------- */
const root = $('s-oido'); root.innerHTML = '<div id="ov"></div>';
const UC = ['#B88CF5','#FFC53D','#7CC4F8','#FF9D7A','#F59AC8','#6ED3C2','#A9B4FF','#C8D96A'], UI = ['home','steps','arc','stack','back','four','key','peg'];
const view = $('ov'), GO = '#2C9A67'; let S = null, saved = Datos.get('sesion', null), t0 = 0, tuneStop = null, later, mas = false, puesto = -1, viaje;
if (saved && (saved.done || !saved.qs?.[saved.n])) saved = null;
const inst = () => Datos.get('inst', 'piano'), play = (ev, i) => ev?.length ? Sonido.play(ev, i || inst()) : 0;
const keep = () => Datos.set('sesion', S), full = on => document.body.classList.toggle('ses', on);
const leave = () => { if (tuneStop) tuneStop(); clearTimeout(later); Sonido.stop(); if (S) { saved = !S.done && (S.n || S.state === 'done') ? S : null; S = null; Datos.set('sesion', saved); } };
const luna = (p, px) => `<div class="luna">${Quiro.svg(p, px)}</div>`;

function home() {
  leave(); full(false); const s = streak(), L = lessons(), lv = level(), nx = nextUp(), d = due(), foco = saved?.kind === 'leccion' ? saved.key.split('.').map(Number) : nx, g = goal(), T = tries(), fresh = !log.length, met = s.today >= g;
  const acc = {}; for (const x of T) { const a = acc[x.e] ||= [0,0]; a[0] += x.ok; a[1]++; }
  const tit = saved ? saved.title : nx ? U[nx[0]][2][nx[1]][0] : 'Ruta completa', eti = saved ? 'Lo dejaste a medias' : fresh ? 'Hola, soy Quiro. Empezamos por' : met ? 'Meta de hoy cumplida. Si quieres más' : nx ? 'Te toca, en '+U[nx[0]][0] : 'Repasa cuando quieras', C = 2*Math.PI*17;
  view.innerHTML = `<div class="hm"><section class="scene grande">${ESCENA}<div><p class="eti">${esc(eti)}</p><h1>${esc(tit)}</h1>${saved ? '<button class="go" data-a="resume">Continuar</button>' : nx ? `<button class="go" data-l="${nx}">Empezar</button>` : '<button class="go" data-a="free">Practicar</button>'}</div>${luna(met && !saved ? 'duerme' : 'dirige', 136)}</section>
  <div class="side"><div class="tira"><span class="fire" role="img" aria-label="Racha: ${s.n} ${s.n === 1 ? 'día' : 'días'}">${Ico('fire')}${s.n}</span><span role="img" aria-label="Hoy: ${s.today} de ${g} preguntas"><svg width="22" height="22" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="17" fill="none" stroke="var(--off)" stroke-width="8"/><circle cx="21" cy="21" r="17" fill="none" stroke="var(--lila)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C*Math.min(1, s.today/g)} ${C}" transform="rotate(-90 21 21)" ${s.today ? '' : 'opacity="0"'}/></svg>${s.today}/${g}<small>hoy</small></span><button data-a="mas" aria-expanded="${mas}" aria-controls="o-mas">${Ico('more')}Más</button>
    <div id="o-mas" ${mas ? '' : 'hidden'}><div class="wk" role="group" aria-label="Tu semana">${s.week.map(([n, y], i) => `<i class="${y ? 'y' : ''}${i === 6 ? ' h' : ''}" aria-label="${n}${y ? ', practicado' : ''}">${y ? Ico('ok') : n}</i>`).join('')}</div><p class="soft">${points().toLocaleString('es-ES')} puntos</p><div class="acts"><button data-a="level">${Ico('bars')}${lv ? 'Repetir prueba de nivel' : 'Prueba de nivel'}</button><button data-a="free">${Ico('dial')}Práctica libre</button></div></div></div>
    ${d.length ? `<div class="acts"><button data-a="review">${Ico('again')}Repasar fallos<small>${d.length}</small></button></div>` : ''}
  <section class="card pie"><h2>Tus aciertos</h2>${T.length ? `<div class="st">${Object.entries(acc).map(([e, a]) => `<span>${esc(EX[e].n)}</span><div><i style="width:${100*a[0]/a[1]}%"></i></div><b>${Math.round(100*a[0]/a[1])} %</b>`).join('')}</div>` : '<p class="soft" style="margin-top:6px">Cuando practiques, verás aquí qué se te da mejor.</p>'}
    <div class="row" style="margin-top:20px;gap:14px"><label class="f"><span>Meta diaria</span><select id="goal"><option value="10">10 preguntas, 3 min</option><option value="20">20 preguntas, 5 min</option><option value="40">40 preguntas, 10 min</option></select></label><label class="f"><span>Sonido</span><select id="inst"><option value="piano">Piano</option><option value="guitarra">Guitarra</option></select></label></div></section></div>
  <section aria-label="Ruta" class="ruta"><div class="us">${U.map((u, i) => unit(u, i, L, lv, foco)).join('')}</div><p class="soft" style="text-align:center">Superas una lección con 8 de 10. Con 9 o más en dos días distintos, se lleva la estrella. Dos minutos en Tocar cuentan como 10 preguntas.</p></section></div>`;
  $('goal').value = g; $('inst').value = inst(); $('goal').onchange = e => { Datos.set('meta', +e.target.value); home(); }; $('inst').onchange = e => { Datos.set('inst', e.target.value); play([[0, [60,64,67], 1.6]]); };
}
// Deja la lección actual en el centro. Si acabas de hacer otra, sale desde ella y baja hasta la nueva
function centra(desde) {
  clearTimeout(viaje); puesto = -1; const quieto = () => !S && !root.hidden && view.querySelector('.hm');
  const y = n => { const r = n.getBoundingClientRect(), nav = $('nav').getBoundingClientRect(), alto = nav.top > 0 ? nav.top : innerHeight; return Math.max(0, Math.min(document.documentElement.scrollHeight-innerHeight, scrollY+r.top+r.height/2-alto/2)); };
  requestAnimationFrame(() => { if (!quieto()) return; const n = view.querySelector('.nodo.now'); if (!log.length || !n || saved && saved.kind !== 'leccion') return scrollTo(0, 0);
    const a = desde && view.querySelector(`[data-l="${desde}"]`)?.parentNode; if (!a || a === n) { scrollTo(0, y(n)); puesto = scrollY; return; }
    scrollTo(0, y(a)); const ini = scrollY; viaje = setTimeout(() => { const m = quieto() && view.querySelector('.nodo.now'); if (m && Math.abs(scrollY-ini) < 4) scrollTo({ top:y(m), behavior:suave() }); }, 450); });
}
function unit(u, i, L, lv, nx) { // cabecera de color y lecciones colgadas de una cuerda
  const dx = [0,-68,0,68], st = 152, n = u[2].length, off = i%2 ? 2 : 0, X = j => 180+dx[(j+off)%4], Y = j => 78+j*st, P = k => { let p = `M${X(0)} ${Y(0)}`; for (let j = 1; j <= k; j++) p += `C${X(j-1)} ${Y(j-1)+72} ${X(j)} ${Y(j)-72} ${X(j)} ${Y(j)}`; return p; };
  let done = 0; while (done < n && L[i+'.'+done]?.ok) done++; const reach = Math.min(n-1, done);
  const deco = { 1:['dirige', 1], 4:['contento', 1], 6:['normal', 1] }[i], side = deco && (dx[(deco[1]+off)%4] < 0 ? 'right' : 'left');
  return `<div class="uni" style="--c:${UC[i]}"><div class="uh">${Ico(UI[i])}<div><h2>${esc(u[0])}</h2><p>${esc(u[1])}</p></div></div><div class="cuerda" style="height:${78+(n-1)*st+88}px"><svg width="360" height="${78+n*st}" viewBox="0 0 360 ${78+n*st}" fill="none" stroke-width="9" stroke-linecap="round" aria-hidden="true"><path d="${P(n-1)}" stroke="var(--off)"/>${done ? `<path d="${P(reach)}" stroke="var(--c)"/>` : ''}</svg>${deco ? `<div class="deco" style="${side}:0;top:${Y(deco[1])-66}px">${Quiro.svg(deco[0], 112)}</div>` : ''}
    ${u[2].map((l, j) => { const k = i+'.'+j, o = isOpen(i, j, L, lv), x = L[k], top = x?.top.size > 1, now = nx && nx[0] === i && nx[1] === j; return `<div class="nodo ${now ? 'now' : x?.ok ? 'ok' : o ? 'op' : 'lo'}" style="left:calc(50% + ${X(j)-180}px);top:${Y(j)-35}px">${now ? `<em style="--sx:${j ? Math.sign(X(j)-X(j-1))*34 : 0}px">${saved ? 'Continuar' : 'Empezar'}</em>` : ''}<button ${now && saved?.kind === 'leccion' ? 'data-a="resume"' : `data-l="${i},${j}"`} ${o || now ? '' : 'disabled'} aria-label="${esc(l[0])}${top ? ', dominada' : x?.ok ? ', superada' : o ? '' : ', bloqueada'}">${Ico(top ? 'star' : x?.ok ? 'ok' : o ? UI[i] : 'lock')}</button><span>${esc(l[0])}</span></div>`; }).join('')}</div></div>`;
}
view.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.l) startLesson(...d.l.split(',').map(Number)); else if (d.a === 'resume') { S = saved; saved = null; S.state === 'done' ? next() : ask(); } else if (d.a === 'review') begin({ kind:'repaso', title:'Repaso', qs:shuffle(due().slice(0, 12)).map(x => make(x.e, x.i, x.c || defCtx(x.e, x.i))) }); else if (d.a === 'level') begin({ kind:'nivel', title:'Prueba de nivel', u:1, hits:0, qs:fromSpecs(LV[1], 3) }); else if (d.a === 'free') freeView(); else if (d.a === 'home') { home(); centra(hecha); hecha = null; } else if (d.a === 'mas') abre(!mas); });
const abre = v => { mas = v; const b = view.querySelector('[data-a=mas]'); if (b) { b.setAttribute('aria-expanded', v); $('o-mas').hidden = !v; } };
document.addEventListener('click', e => { if (mas && !e.target.closest('.tira')) abre(false); }); addEventListener('keydown', e => { if (mas && e.key === 'Escape') { abre(false); view.querySelector('[data-a=mas]')?.focus(); } });
const defCtx = (e, i) => { const s = EX[e].sets?.find(s => s[1].includes(i)); return s ? { ...s[2], pool:s[1] } : {}; };
const exit = '<button class="icon" data-a="home" aria-label="Salir">'+Ico('x')+'</button>';

function startLesson(u, l) {
  const [title, specs, intro] = U[u][2][l]; let qs;
  if (specs === 'guitar') qs = [1,2,3,4,5].map(s => make('afi', '8', { str:s })); else qs = fromSpecs(specs, specs[0][0] === 'afi' ? 5 : 10);
  const s = { kind:'leccion', key:u+'.'+l, title, qs };
  if (!intro) return begin(s);
  const e = specs[0][0], x = EX[e]; Sonido.stop(); full(true);
  view.innerHTML = `<div class="sesion">${exit}<div style="display:flex;align-items:center;gap:14px">${Quiro.svg('dirige', 118)}<div><p class="tag" style="margin:0">${esc(title)}</p><h2>Escúchalos antes de empezar</h2></div></div><div class="intro">${intro.map((i, k) => `<button data-n="${k}">${Ico('sound')}<span>${esc(x.lab(i))}<small>${esc(x.info(i))}</small></span></button>`).join('')}</div><p class="soft">Las sensaciones orientan. Si a ti te sugiere otra cosa, quédate con la tuya.</p><button class="go wide" id="ini" style="margin-top:22px">Empezar</button></div>`; scrollTo(0, 0);
  view.querySelectorAll('[data-n]').forEach(b => b.onclick = () => play(x.demo(intro[b.dataset.n]))); $('ini').onclick = () => begin(s);
}
function freeView(e = 'int') {
  const x = EX[e], sets = x.sets || [['Todo', x.items]]; let on = new Set(sets[0][1]), ctx = sets[0][2] || {}, cs = 0; full(true);
  view.innerHTML = `<div class="sesion">${exit}<h1 style="margin:8px 0 16px">Práctica libre</h1><label class="f"><span>Ejercicio</span><select id="fe">${Object.keys(EX).map(k => `<option value="${k}">${esc(EX[k].n)}</option>`).join('')}</select></label><h3 style="margin-top:22px">Dificultad</h3><div class="chips" id="fs">${sets.map((s, i) => `<button data-s="${i}">${esc(s[0])}</button>`).join('')}</div><h3>Qué puede salir</h3><div class="chips g" id="fi">${x.items.map((i, k) => `<button data-i="${k}">${esc(x.lab(i))}</button>`).join('')}</div><label class="f"><span>Preguntas</span><select id="fn"><option>10</option><option>20</option><option>40</option></select></label><button class="go wide" id="ini" style="margin-top:22px">Empezar</button></div>`; scrollTo(0, 0);
  const paint = () => { x.items.forEach((i, k) => view.querySelector(`[data-i="${k}"]`).setAttribute('aria-pressed', on.has(i))); sets.forEach((s, k) => view.querySelector(`[data-s="${k}"]`).setAttribute('aria-pressed', k === cs)); }; paint();
  $('fe').value = e; $('fe').onchange = v => freeView(v.target.value);
  $('fs').onclick = v => { const s = sets[v.target.dataset.s]; if (s) { cs = +v.target.dataset.s; on = new Set(s[1]); ctx = s[2] || {}; paint(); } }; $('fi').onclick = v => { const i = x.items[v.target.dataset.i]; if (i == null) return; on.has(i) ? on.delete(i) : on.add(i); cs = -1; paint(); };
  $('ini').onclick = () => { const solo = ['afi','tonica','mel','oyeg','vdei','falta','bajo','prog','fin','inv','cadn','modo','modu'].includes(e); if (on.size < (solo ? 1 : 2)) return Aviso('Elige al menos '+(solo ? 'una opción.' : 'dos opciones.')); begin({ kind:'libre', title:x.n, ex:e, qs:fromSpecs([[e, x.items.filter(i => on.has(i)), ctx]], +$('fn').value) }); };
}
function cancion({ title, key, chords }) {
  const rs = chords.map(c => roman(c.r-key.r, c.q)).filter((g, i, a) => g !== a[i-1]), cnt = {}; rs.forEach(g => cnt[g] = (cnt[g] || 0)+1); const pool = Object.keys(cnt).sort((a, b) => cnt[b]-cnt[a]).slice(0, 6), k = key.r, mi = key.minor, qs = [];
  for (let n = 0; n < 10; n++) { const g = pick(n%3 === 1 && pool.length > 2 ? pool.filter(v => v !== 'I' && v !== 'i') : pool), j = R(Math.max(1, rs.length-3)), run = rs.slice(j, j+4), nm = v => `${v} (${chN(v, k, mi)})`;
    if (n%3 === 1 && pool.length > 2) { const all = [...new Set(pool.map(v => chN(v, k, mi)))]; qs.push({ e:'gac', nolog:1, i:g, p:`${nn(k, k, mi)} ${mi ? 'menor' : 'mayor'} es la casa de esta canción. ¿Cuál es su ${g}?`, play:seq(k, [mi ? 'i' : 'I', g], 1), o:shuffle(near(all, chN(g, k, mi), 4)).map(v => [v, v]), a:chN(g, k, mi), why:`El ${g} es ${chN(g, k, mi)}${FEEL[g] && !mi ? ', que '+FEEL[g] : ''}.` }); }
    else if (n%3 === 2 && run.length === 4 && pool.length > 2) { const o = near(pool, run[3], 4), op = {}; if (!pool.includes(run[3])) { n--; if (Math.random() < .02) break; continue; } o.forEach(v => op[v] = seq(k, [...run.slice(0,3), v], .9)); qs.push({ e:'gac', nolog:1, i:g, p:`Un trozo de la canción: ${run.slice(0,3).map(v => chN(v, k, mi)).join(', ')} y… ¿qué acorde suena después?`, play:seq(k, run, .9), o:o.map(v => [v, nm(v)]), a:run[3], op, why:`Era ${nm(run[3])}.` }); }
    else if (pool.length > 1) qs.push({ ...make('gac', g, { key:k, minor:mi, pool }), nolog: !EX.gac.items.includes(g) || mi }); }
  if (!qs.length) return; location.hash = 'oido'; setTimeout(() => begin({ kind:'cancion', title, qs, song:{ title, key, chords } }), 60);
}

function begin(s) { saved = null; Aviso(''); S = Object.assign({ n:0, ok:0, first:s.qs.length, miss:0, state:'ask' }, s); ask(); }
function ask() {
  const q = S.qs[S.n]; S.state = 'ask'; S.sel = null; keep(); if (tuneStop) tuneStop(); clearTimeout(later); full(true);
  view.innerHTML = `<div class="sesion"><div class="pg">${exit}<div role="progressbar" aria-valuenow="${S.n}" aria-valuemax="${S.qs.length}"><i style="width:${Math.max(3, 100*S.n/S.qs.length)}%"></i></div><b class="fr">${S.n+1}/${S.qs.length}</b></div><p class="tag">${esc(S.title)}${q.again ? ', otra vez' : ''}</p><h2 id="qp">${esc(q.p)}</h2>${q.tune ? '<div id="tn"></div>' : `<div class="mid"><button class="lis" id="lis" aria-label="Escuchar">${Ico('sound')}</button></div>${q.keys ? '<div class="kb" id="kb"></div>' : `<div class="ops${q.o.length === 7 ? ' m s7' : q.o.length > 6 ? ' m' : ''}">${q.o.map(([v, l], i) => `<button data-o="${i}">${esc(l)}</button>`).join('')}</div>`}${q.hear ? '<button class="go wide" id="chk" style="margin-top:18px" disabled>Es esta</button>' : ''}`}</div><div id="fbk" aria-live="polite"></div>`;
  view.firstChild.style.paddingBottom = ''; scrollTo(0, 0); t0 = performance.now(); if (q.tune) return tuner(q); $('lis').onclick = () => { clearTimeout(later); play(q.play, q.inst); };
  if (q.keys) keysDraw(q); else view.querySelectorAll('[data-o]').forEach(b => b.onclick = () => choose(+b.dataset.o)); if (q.hear) $('chk').onclick = () => answer(S.sel); play(q.play, q.inst);
}
function choose(i) { const q = S.qs[S.n], v = q.o[i]?.[0]; if (v == null) return; clearTimeout(later); if (S.state !== 'ask') return q.op?.[v] && play(q.op[v], q.inst); if (!q.hear) return answer(v); S.sel = v; play(q.op[v], q.inst); view.querySelectorAll('[data-o]').forEach((b, j) => b.classList.toggle('sel', j === i)); $('chk').disabled = false; }
function keysDraw(q, v) { // teclado de una octava; solo suenan las teclas que entran en juego
  let w = '', b = '', i = 0; const mark = (m, x, y) => v != null && (String(m) === q.a || String(m) === v) ? `<path d="${String(m) === q.a ? `M${x-8} ${y}l6 6 11-13` : `M${x-7} ${y-7}l14 14m0-14l-14 14`}" fill="none" stroke="#2B1A45" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>` : '';
  for (let m = 0; m < 12; m++) { const on = q.o.some(o => o[0] === String(m)), wh = MAJ.includes(m), c = v != null && String(m) === q.a ? '#4CCB8F' : v != null && String(m) === v ? '#FF8576' : wh ? (on ? '#fff' : '#E6DDF2') : on ? '#2B1A45' : '#A898BE', A = on ? `data-k="${m}" role="button" tabindex="0" aria-label="${nn(m)}" style="cursor:pointer"` : '';
    if (wh) { w += `<rect ${A} x="${i*50+1}" y="1" width="50" height="182" rx="9" fill="${c}" stroke="#2B1A45" stroke-width="2"/><text x="${i*50+26}" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#2B1A45" pointer-events="none">${nn(m)}</text>${mark(m, i*50+26, 138)}`; i++; } else b += `<rect ${A} x="${i*50-15}" y="1" width="32" height="108" rx="7" fill="${c}" stroke="#2B1A45" stroke-width="2"/>${mark(m, i*50+1, 88)}`; }
  $('kb').innerHTML = `<svg viewBox="0 0 352 185">${w}${b}</svg>`; const go = e => { const k = e.target.dataset.k; if (k != null) choose(q.o.findIndex(o => o[0] === k)); }; $('kb').onclick = go; if (v == null) SinLupa($('kb'), '[data-k]', true); $('kb').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(e); } };
}
const logTry = (q, ok) => { if (!q.nolog && S.kind !== 'nivel') add({ e:q.e, i:q.i, ok:ok ? 1 : 0, ms:Math.round(performance.now()-t0), ...(!ok && q.c && { c:q.c }) }); };
function answer(v) {
  const q = S.qs[S.n], ok = v === q.a; S.state = 'done'; Sonido.stop();
  if (!q.again) { if (ok) { S.ok++; if (S.kind === 'nivel') S.hits++; } else S.miss++; logTry(q, ok); }
  if (!ok && !q.again && S.kind !== 'nivel') S.qs.push({ ...q, again:1 });
  if (q.keys) keysDraw(q, v); else view.querySelectorAll('[data-o]').forEach((b, i) => { const x = q.o[i][0]; b.classList.remove('sel'); if (x === q.a) { b.classList.add('good'); b.insertAdjacentHTML('afterbegin', Ico('ok')); } else if (x === v) { b.classList.add('bad'); b.insertAdjacentHTML('afterbegin', Ico('x')); } if (!q.op) { b.style.cursor = 'default'; b.onclick = null; } }); if (q.hear) $('chk').hidden = true;
  const A = q.op?.[v], B = q.op?.[q.a], len = A && Math.max(...A.map(e => e[0]+e[2])), diff = !ok && A && B && A.length ? [...A, ...B.map(e => [e[0]+len+.5, ...e.slice(1)])] : null;
  result(ok, q.why, diff, q.inst, q.op); later = setTimeout(() => play(q.after || (ok ? null : q.play), q.inst), 800);
}
function result(ok, why, diff, ins, cmp) {
  Sonido.aviso(ok); $('fbk').innerHTML = `<div class="hoja ${ok ? 'si' : 'no'}"><div><div><b>${Ico(ok ? 'ok' : 'x')}${ok ? pick(['Eso es','Buen oído','Muy bien']) : 'Casi'}</b><p style="margin-top:4px">${esc(why)}</p>${cmp && !diff ? '<p class="soft" style="color:inherit;font-size:15px">Toca las opciones para compararlas.</p>' : ''}</div>${Quiro.svg(ok ? 'contento' : 'triste', 108)}<div class="bs">${diff ? '<button id="dif">Oír la diferencia</button>' : ''}<button class="go" id="nx">Continuar</button></div></div></div>`;
  S.state = 'done'; if (S.kind === 'nivel') levelStep(); if (S.n+1 >= S.qs.length) commit(); keep(); $('nx').onclick = next; if (diff) $('dif').onclick = () => { clearTimeout(later); play(diff, ins); };
  const h = view.querySelector('.hoja').offsetHeight; view.firstChild.style.paddingBottom = h+16+'px'; $('nx').focus({ preventScroll:true }); const o = view.querySelector('.ops,.kb'), over = o ? o.getBoundingClientRect().bottom-(innerHeight-h-14) : 0; if (over > 0) scrollBy({ top:over, behavior:suave() });
}
function levelStep() { if (S.n+1 < S.qs.length) return; if (S.hits >= 3 && S.u < 7) { S.u++; S.hits = 0; S.qs.push(...fromSpecs(LV[S.u], 3)); S.first = S.qs.length; } else S.lv = S.hits >= 3 ? 7 : S.u-1; }
function commit() { // se guarda al contestar la última, no al salir de la pantalla
  if (S.done) return; S.done = true; const pct = Math.round(100*S.ok/S.first); if (S.kind === 'nivel') add({ e:'nivel', i:'nivel', n:S.lv, ok:1 }); else if (S.kind === 'leccion') add({ e:'leccion', i:S.key, ok:pct >= 80 ? 1 : 0, n:pct }); }
let hecha = null; // lección recién terminada
function next() { clearTimeout(later); Sonido.stop(); S.n++; if (S.n < S.qs.length) ask(); else end(); }
function end() {
  const s = S, pct = 100*s.ok/s.first, k = streak(), good = s.kind === 'nivel' || pct >= 80; let h, p;
  if (s.kind === 'nivel') { h = s.lv ? `Empiezas en ${U[Math.min(s.lv, 6)][0]}` : 'Empiezas por el principio'; p = s.lv ? 'He abierto todo lo anterior por si quieres repasarlo.' : 'La base es corta y se nota en todo lo demás.'; }
  else { h = s.kind === 'leccion' ? (good ? 'Lección superada' : 'Ya casi la tienes') : 'Buen repaso'; p = s.kind === 'leccion' && !good ? 'Se supera con 8 de cada 10. Lo que has fallado saldrá más a menudo.' : k.today >= goal() ? 'Meta de hoy cumplida.' : `Te faltan ${goal()-k.today} preguntas para la meta de hoy.`; }
  S = null; keep(); full(true); hecha = s.kind === 'leccion' ? s.key.replace('.', ',') : null; const nx = nextUp();
  const conf = good ? `<div class="conf">${Array.from({ length:12 }, (_, i) => `<span style="--x:${44+R(10)}%;--dx:${Math.round(Math.cos(i*.52)*150)}px;--dy:${Math.round(Math.sin(i*.52)*130-30)}px;--c:${UC[i%8]}">${Ico('song')}</span>`).join('')}</div>` : '';
  view.innerHTML = `<div class="fin"><section class="scene">${ESCENA}${luna(good ? 'contento' : 'normal', 200)}${conf}</section><div><h1>${esc(h)}</h1><p>${esc(p)}</p></div>${s.kind === 'nivel' ? '' : `<div class="stats"><div><b>${s.ok}/${s.first}</b><span>a la primera</span></div><div><b>+${s.ok*10+s.miss*2}</b><span>puntos</span></div><div><b class="fire">${Ico('fire')}${k.n}</b><span>${k.n === 1 ? 'día' : 'días'} de racha</span></div></div>`}<button class="go wide" data-a="home">Continuar</button><div class="row" style="justify-content:center">${nx && s.kind === 'leccion' ? `<button data-l="${nx}">Siguiente: ${esc(U[nx[0]][2][nx[1]][0])}</button>` : ''}${s.kind !== 'nivel' ? `<button id="rep">${Ico('again')}Repetir</button>` : ''}</div></div>`; scrollTo(0, 0);
  if ($('rep')) $('rep').onclick = () => s.kind === 'leccion' ? startLesson(...s.key.split('.').map(Number)) : s.kind === 'cancion' ? cancion(s.song) : begin({ kind:s.kind, title:s.title, qs:shuffle(s.qs.filter(q => !q.again)).map(q => make(q.e, q.i, q.c)) });
}

/* ---------- Clavija virtual ---------- */
function tuner(q) {
  const { m, start, tol } = q.tune; let c = start, mine, timer, moved = 0; const N = Array.from({ length:18 }, (_, i) => `<rect x="95" y="6" width="10" height="16" rx="4" transform="rotate(${i*20} 100 100)"/>`).join('');
  $('tn').innerHTML = `<svg id="knob" viewBox="0 0 200 210" role="slider" tabindex="0" aria-label="Clavija" aria-valuemin="-100" aria-valuemax="100"><circle cx="100" cy="108" r="90" fill="var(--canto)"/><g id="kn"><circle cx="100" cy="100" r="90" fill="var(--lila)"/><g fill="var(--canto)">${N}</g><circle cx="100" cy="100" r="58" fill="#EADBFF"/><rect x="92" y="34" width="16" height="52" rx="8" fill="#FFC53D" stroke="#2B1A45" stroke-width="3"/><circle cx="100" cy="100" r="9" fill="#2B1A45"/></g></svg><p class="soft" style="text-align:center">Gira la rueda. Cuanto más lento es el «uauaua», más cerca estás.</p><div class="row" style="justify-content:center;margin:14px 0 20px"><button id="k-">Aflojar</button><button id="lis2">${Ico('sound')}Oír</button><button id="k+">Apretar</button></div><button class="go wide" id="chk">Ya está afinada</button>`;
  const show = () => { $('kn').setAttribute('transform', `rotate(${c*3+q.tune.off} 100 100)`); $('knob').setAttribute('aria-valuenow', Math.round(c-start)); if (mine) mine.playbackRate.value = 2**(c/1200); };
  q.tune.off = q.tune.off ?? R(360); // la posición visual no da pistas
  const pluck = () => { if (!$('knob')) return stop(); Sonido.stop(); const a = Sonido.ctx(), r = Sonido.string(m, .42); mine = Sonido.string(m, .42); mine.playbackRate.value = 2**(c/1200); r.start(a.currentTime+.03); mine.start(a.currentTime+.03); clearTimeout(timer); timer = setTimeout(pluck, 3100); };
  const stop = () => { clearTimeout(timer); mine = null; Sonido.stop(); tuneStop = null; }; tuneStop = stop; const mv = d => { if (S?.state !== 'ask') return; c = Math.max(-100, Math.min(100, c+d)); show(); if (!moved++) pluck(); };
  show(); pluck(); $('lis2').onclick = () => S.state === 'ask' && pluck(); $('k-').onclick = () => mv(-1); $('k+').onclick = () => mv(1);
  const K = $('knob'); SinLupa(K, '#knob'); let last = null; const ang = e => { const r = K.getBoundingClientRect(); return Math.atan2(e.clientY-r.top-r.height*.476, e.clientX-r.left-r.width/2)*180/Math.PI; };
  K.onpointerdown = e => { K.setPointerCapture(e.pointerId); last = ang(e); }; K.onpointermove = e => { if (last == null) return; const a = ang(e); let d = a-last; if (d > 180) d -= 360; if (d < -180) d += 360; last = a; mv(d/3); }; K.onpointerup = K.onpointercancel = () => last = null;
  K.onkeydown = e => { const d = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1 }[e.key]; if (d) { e.preventDefault(); mv(d); } };
  $('chk').onclick = () => { const ok = Math.abs(c) <= tol, r = Math.abs(c).toFixed(1).replace('.', ','); stop(); S.state = 'done'; if (!q.again) { if (ok) S.ok++; else { S.miss++; S.qs.push({ ...q, tune:{ ...q.tune }, again:1 }); } logTry(q, ok); } $('chk').hidden = true; result(ok, ok ? `Te has quedado a ${r} centésimas.` : `Se ha quedado ${r} centésimas ${c > 0 ? 'alta' : 'baja'}; el margen era de ${tol}. Así suena afinada.`); if (!ok) later = setTimeout(() => play([[0, [m, m], 2.6]], 'guitarra'), 800); };
}
addEventListener('keydown', e => { if (!S || root.hidden || e.ctrlKey || e.metaKey || e.altKey || /SELECT|INPUT|TEXTAREA/.test(e.target.tagName)) return; const q = S.qs[S.n]; if (/^[1-9]$/.test(e.key) && q && !q.tune && !q.keys) choose(e.key-1); else if (e.key.toLowerCase() === 'r') ($('lis') || $('lis2'))?.click(); });
return { cancion, add, log: () => log, store: () => Datos.set('intentos', log),
  merge(l) { const m = new Map(log.map(x => [x.id, x])); let n = 0; for (const x of l) { const y = m.get(x.id); if (!y) { log.push(x); m.set(x.id, x); n++; } else if (x.s) y.s = 1; } if (n) log.sort((a, b) => a.t-b.t); Datos.set('intentos', log); return n; },
  reset() { log = []; Datos.set('intentos', log); }, refresh() { if (!S && !root.hidden && view.querySelector('.hm')) { const y = scrollY, sigue = puesto >= 0 && Math.abs(y-puesto) < 4; home(); sigue ? centra() : scrollTo(0, y); } }, show() { if (!S || !view.firstChild) { mas = false; home(); centra(); } }, hide() { leave(); hecha = null; full(false); view.innerHTML = ''; }, EX, U, make, fromSpecs, due, streak };
})();
