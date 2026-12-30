// Curso de ritmos de guitarra: escuchar, palmear, tocar apagado y tocar con acordes, con corrección del momento de cada golpe
const Curso = (() => {
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';'), mod = (a, n) => ((a%n)+n)%n, L = Lecciones, C = Canciones, AFIN = [40,45,50,55,59,64];
const EN = { Do:'C', Re:'D', Mi:'E', Fa:'F', Sol:'G', La:'A', Si:'B' }, ingles = () => C.opt.nota === 'en', nom = n => ingles() ? n.replace(/^(Do|Re|Mi|Fa|Sol|La|Si)/, x => EN[x]).replace(/^(.)b/, '$1b') : n;
const post = k => typeof k === 'object' ? k : { ...L.postura(k), n:nom(L.postura(k).n) }, META = 75; // por ciento a tiempo para dar una parte por buena
const guardado = () => Object.assign({ h:{}, v:{} }, Datos.get('tk.curso', {})), pon = f => { const g = guardado(); f(g); Datos.set('tk.curso', g); };
const hechas = id => guardado().h[id] || [], cuantas = id => hechas(id).filter(Boolean).length, total = () => L.todas.filter(l => cuantas(l.id) === 4).length;
const siguiente = () => L.todas.find(l => cuantas(l.id) < 4) || L.todas[0];
const conAcordes = s => s.lines ? s.lines.flat().some(t => t.c) : s.chords?.some(Boolean), canciones = () => Datos.get('songs', []).filter(conAcordes);
const root = $('s-tocar'); let S = null, P = null, volver = () => {}, pedida = null, turno = 0;

/* ---------- Portada: seguir por donde ibas, y los temas ---------- */
let tema = null; const hechasU = u => u.l.filter(l => cuantas(l.id) === 4).length;
const cab = (t, d, sub) => `<header class="cabs"><button class="icon" ${d} aria-label="Volver">${Ico('atras')}</button><div><h1>${esc(t)}</h1>${sub ? `<p class="soft">${esc(sub)}</p>` : ''}</div></header>`;
const fila = (d, t, sub, fin) => `<button class="filc" ${d}><span><b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${fin || Ico('next')}</button>`;
function tarjeta() { return fila('data-curso="1"', 'Curso de ritmos', total() || cuantas(siguiente().id) ? 'Sigue con: '+siguiente().n : 'Aprende a rasguear desde cero'); }
function portada() {
  para(); S = null; tema = null; document.body.classList.remove('ses'); const l = siguiente(), n = total();
  root.innerHTML = `<div class="curso">${cab('Curso de ritmos', 'data-sale="1"')}<section class="scene">${ESCENA}<div><p class="eti">${n || cuantas(l.id) ? 'Sigue por aquí' : 'Empieza por aquí'}</p><h1>${esc(l.n)}</h1><button class="go" data-lec="${l.id}">${cuantas(l.id) ? 'Seguir' : 'Empezar'}</button></div><div class="luna">${Quiro.svg('dirige', 136)}</div></section>
  <h2>Temas</h2><div class="filas">${L.U.map(u => fila(`data-tema="${u.id}"`, u.n, `${hechasU(u)} de ${u.l.length}`)).join('')}${fila('data-canc="1"', 'Una canción tuya', 'Su ritmo, con sus acordes')}</div></div>`;
}
function verTema(id) { const u = L.U.find(u => u.id === id); tema = id; para(); S = null; document.body.classList.remove('ses');
  root.innerHTML = `<div class="curso">${cab(u.n, 'data-curso="1"', u.g)}<div class="filas">${u.l.map(l => fila(`data-lec="${l.id}"`, l.n, l.g, cuantas(l.id) === 4 ? Ico('ok') : '')).join('')}</div>${u.nota ? `<p class="soft nota2">${esc(u.nota)}</p>` : ''}</div>`; }
function verCanciones() { const M = canciones(); tema = 'canc'; root.innerHTML = `<div class="curso">${cab('Una canción tuya', 'data-curso="1"')}${M.length ? `<div class="filas">${M.map(s => fila(`data-cancion="${esc(s.id)}"`, s.title || 'Sin título', s.artist || '')).join('')}</div>` : '<p>Guarda una canción con acordes y aparecerá aquí.</p><a class="bt2" href="#canciones">Ir a Canciones</a>'}</div>`; }
const fuera = () => { para(); tema === 'canc' ? (S = null, document.body.classList.remove('ses'), verCanciones()) : tema ? verTema(tema) : portada(); scrollTo(0, 0); };
root.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.curso) portada(); else if (d.tema) verTema(d.tema); else if (d.canc) verCanciones(); else if (d.lec) return lec(L.todas.find(l => l.id === d.lec)); else if (d.sale) { cierra(); volver(); } else if (d.fuera) return fuera(); else if (d.ir) return S && ir(+d.ir); else if (d.cancion) return lec(deCancion(canciones().find(s => s.id === d.cancion))); else return; scrollTo(0, 0); });

/* ---------- Una canción convertida en lección ---------- */
function deCancion(s) {
  s = Object.assign({ tr:0, capo:0, bpb:4, shift:0 }, s); const N = ingles() ? ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'] : ['Do','Do#','Re','Mib','Mi','Fa','Fa#','Sol','Lab','La','Sib','Si'], cej = s.capo || 0;
  const ac = c => { const r = mod(c.r+s.tr, 12); return { n:N[r]+(c.l ?? c.q ?? ''), f:C.guitar(mod(r-cej, 12), Q[c.q] ? c.q : '', s).f, cej }; }, run = []; const mete = (a, n) => { const u = run.at(-1); if (u && u[0].n === a.n) u[1] += n; else run.push([a, n]); };
  if (s.lines) for (const t of s.lines.flat()) { if (!t.c) continue; const a = ac(t.c); if (run.at(-1)?.[0].n !== a.n) run.push([a, s.bpb]); }
  else { const q = s.chords.slice(s.shift%s.bpb), n = Math.max(s.bpb, q.length-q.length%s.bpb); let u = q.find(Boolean); for (let i = 0; i < n; i++) { u = q[i] || u; mete(ac(u), 1); } }
  return { id:'s:'+s.id, n:s.title || 'Tu canción', cancion:1, c:s.bpb, s:s.bpb === 6 ? 1 : 2, p:Ritmo.de(s), ac:run, bpm:Math.round(s.bpm || 80), max:Math.round(s.bpm || 80), fu:s.bpb === 6 ? [0,3] : null,
    t:'Mantén la mano en movimiento, también cuando no toca.', nota:`${Ritmo.propio(s) ? 'Con el ritmo que elegiste para esta canción.' : 'El ritmo es una sugerencia de Batuta por el compás y la velocidad, no el original.'}${s.lines ? ' Cada acorde dura un compás, porque la letra no dice cuánto dura.' : ''}${cej ? ` Pon la cejilla en el traste ${cej}.` : ''}` };
}

/* ---------- Dibujo del patrón ---------- */
const trazo = d => `<svg viewBox="0 0 24 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`, AB = w => `<path d="M12 5v30M4 27l8 8 8-8" stroke-width="${w}"/>`, AR = w => `<path d="M12 35V5M4 13l8-8 8 8" stroke-width="${w}"/>`, GO = y => `<circle cx="12" cy="${y}" r="5" fill="currentColor" stroke="none"/>`;
const DIB = { D:trazo(AB(5.5)), d:trazo(AB(3)), U:trazo(AR(5.5)), u:trazo(AR(3)), x:trazo('<path d="M4 12l16 16M20 12L4 28" stroke-width="4"/>'), g:trazo(GO(20)), G:trazo('<path d="M12 14v21M4 27l8 8 8-8" stroke-width="5.5"/>'+GO(5)), '-':trazo('<circle cx="12" cy="20" r="2" fill="currentColor" stroke="none" opacity=".5"/>') };
const VOZ = { D:'abajo fuerte', d:'abajo', U:'arriba fuerte', u:'arriba', x:'apagado', g:'golpe en la tapa', G:'golpe y abajo', da:'anular abajo', dm:'medio abajo', di:'índice abajo', ui:'índice arriba', '-':'sin tocar' }, DED = { p:'pulgar', q:'pulgar en el otro bajo', i:'índice', m:'medio', a:'anular' };
const dice = (l, c) => l.ded ? c === '-' ? 'nada' : [...c].map(x => DED[x]).join(' con ') : VOZ[c];
const dibujo = (l, c) => l.ded ? `<span class="mano">${['a','m','i'].map(f => `<i class="${c.includes(f) ? 'si' : ''}">${c.includes(f) ? f : ''}</i>`).join('')}<i class="${/[pq]/.test(c) ? 'si pu' : ''}">${/[pq]/.test(c) ? 'p' : ''}</i></span>` : /^[du][ami]$/.test(c) ? `<span class="rg">${DIB[c[0]]}<em>${c[1]}</em></span>` : DIB[c];
const porFila = l => l.c === 12 ? 6 : l.s === 4 ? 8 : l.c*l.s;
function rejilla(l) {
  const K = L.casillas(l.p), n = porFila(l), mudo = S.parte === 1 ? new Set(L.palmas(l)) : null, A = L.acordes(l), fijo = A.reduce((s, a) => s+a[1], 0)*l.s === K.length, ini = {}; if (fijo && S.parte !== 1 && S.parte !== 2) { let t = 0; for (const [k, d] of A) { ini[t*l.s] = post(k).n; t += d; } }
  let h = ''; for (let i = 0; i < K.length; i += n) h += `<div class="fila" style="--n:${n}">${K.slice(i, i+n).map((c, j) => { const k = i+j, ps = k%l.s === 0; return `<div class="cas${ps ? ' ps' : ''}${mudo && !mudo.has(k) ? ' no' : ''}" data-k="${k}">${fijo && !mudo && S.parte !== 2 ? `<b>${esc(ini[k] || '')}</b>` : ''}${mudo ? trazo(mudo.has(k) ? '<circle cx="12" cy="20" r="8" fill="currentColor" stroke="none"/>' : '<circle cx="12" cy="20" r="2" fill="currentColor" stroke="none" opacity=".5"/>') : dibujo(l, c)}<small>${L.cuenta(l, k)}</small><u></u></div>`; }).join('')}</div>`; return `<div class="rej" role="img" aria-label="${esc(mudo ? 'Palmea en: '+[...mudo].map(k => sitio(l, k)).join(', ') : K.map((c, k) => `${L.cuenta(l, k)}: ${dice(l, c)}`).join(', '))}">${h}</div>`;
}
function leyenda(l) { const K = L.casillas(l.p), o = []; if (l.ded) o.push('<b>p</b> pulgar, <b>i</b> índice, <b>m</b> medio, <b>a</b> anular'); else { if (K.includes('x')) o.push('Aspa: apagado'); if (K.some(c => /[gG]/.test(c))) o.push('Círculo: golpe en la tapa'); if (K.includes('da')) o.push('<b>a</b> anular, <b>m</b> medio, <b>i</b> índice'); } return o.length ? `<p class="soft ley">${o.join('. ')}</p>` : ''; }
function sitio(l, k) { const n = L.casillas(l.p).length/(l.c*l.s), c = L.cuenta(l, k), t = L.cuenta(l, k-k%l.s), q = k%l.s ? `la «${c}» del ${t}` : 'el '+t; return n > 1 ? `${q}${n === 2 ? ` (${k < l.c*l.s ? 'primer' : 'segundo'} compás)` : ''}` : q; }

/* ---------- Una lección: cuatro pasos, uno por pantalla ---------- */
const CORTO = l => ['Escucha', 'Palmea', l.ded ? 'Al aire' : 'Apagado', 'Acordes'];
const TIT = l => ['Escucha', 'Palmea', l.ded ? 'Sin acordes' : 'Cuerdas apagadas', 'Con acordes'];
function frase() { const l = S.l, pal = l.pal || (l.ded ? 'pulgar' : 'todo'); return [ 'Cuenta en voz alta con las casillas.', pal === 'dedos' ? 'Da un toque en cada círculo. El bajo lo pongo yo.' : 'Da un toque en cada círculo.', (l.ded ? 'Deja las cuerdas al aire. Solo trabaja la mano derecha.' : 'Apoya la mano izquierda sin apretar. Solo trabaja la derecha.')+(/g/i.test(l.p) ? ' El círculo es un golpe suave en la tapa, si tiene golpeador.' : ''), l.t.match(/^.+?[.…](?=\s|$)/)?.[0] || l.t][S.parte]; }
const ajuste = () => Object.assign({ metro:true, conMic:false, sinMic:false }, guardado().a);
function lec(l) { para(); Instrumentos.cierra(); document.body.classList.add('ses'); const h = hechas(l.id), f = [0,1,2,3].findIndex(i => !h[i]); S = { l, parte:f < 0 ? 0 : f, bpm:guardado().v[l.id] || l.bpm, notas:true, seg:0, ...ajuste() }; pinta(); }
const ir = k => { para(); S.parte = k; pinta(); };
function pinta() { // antes de tocar: una frase, el dibujo y un botón
  const { l, parte } = S; S.fin = null;
  root.innerHTML = `<div class="paso curso"><div class="pcab"><button class="icon" data-fuera="1" aria-label="Salir">${Ico('x')}</button><h2>${esc(l.n)}</h2></div>
  <div class="barra" role="group" aria-label="Pasos">${CORTO(l).map((t, i) => `<button data-ir="${i}" class="${hechas(l.id)[i] ? 'ya' : ''}"${i === parte ? ' aria-current="step"' : ''}><i></i>${t}</button>`).join('')}</div>
  <div class="pmed"><h1>${TIT(l)[parte]}</h1><p class="que">${esc(frase())}</p>${parte === 3 ? '<div id="cu-k"></div>' : ''}${rejilla(l)}${parte === 0 ? leyenda(l) : ''}</div>
  <div class="ppie"><p id="cu-r" role="status"></p><button id="cu-pad" hidden>Toca aquí</button><div class="bts"><button class="go" id="cu-go"></button><button class="plano" id="cu-b2" hidden></button></div>
  <div id="cu-vel" ${S.velo ? '' : 'hidden'}><button data-v="-2" aria-label="Más lento">−</button><input type="range" min="30" max="${Math.max(200, l.max+20)}" aria-label="Velocidad"><button data-v="2" aria-label="Más rápido">+</button></div><div class="herr" role="group" aria-label="Herramientas"></div></div></div>`;
  herramientas(); const pad = $('cu-pad'); SinLupa(pad, '#cu-pad'); pad.onpointerdown = e => palma(e.timeStamp); pad.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); palma(e.timeStamp); } };
  if (parte === 3) cara(0); quieto(); scrollTo(0, 0);
}
const boton = (id, t, f) => { const b = $(id); b.hidden = !t; if (t) { b.innerHTML = t; b.onclick = f; } };
function quieto() { // botones en reposo
  if (S.parte === 0) { boton('cu-go', Ico('play')+'Escuchar', suena); boton('cu-b2', hechas(S.l.id)[0] ? 'Ya lo conozco, seguir' : '', () => ir(1)); }
  else if (S.parte > 1 && S.sinMic) { boton('cu-go', Ico('play')+'Tocar', suena); boton('cu-b2', 'Ya me sale', () => { marca(); avanza(); }); }
  else { boton('cu-go', 'Empezar', corrige); boton('cu-b2', Ico('play')+'Oírlo', suena); }
}
function botones() { // mientras suena
  const c = P.corr; root.querySelector('.paso').classList.add('va'); if (c) { $('cu-vel').hidden = true; S.velo = false; for (const b of root.querySelectorAll('.herr button')) b.disabled = true; } $('cu-b2').hidden = true; if (c?.toques) { $('cu-go').hidden = true; $('cu-pad').hidden = false; } else boton('cu-go', Ico('pause')+'Parar', () => { para(); pinta(); });
}
function avanza() { if (S.parte < 3) return ir(S.parte+1); // fin de la lección
  const l = S.l, i = L.todas.findIndex(x => x.id === l.id), sig = L.todas[i+1]; para(); Aviso(''); root.innerHTML = `<div class="paso curso"><div class="pmed fin3">${Quiro.svg('contento', 180)}<h1>Ya tienes este ritmo</h1><p class="que">${esc(l.n)}</p></div><div class="ppie">${!l.cancion && sig ? `<button class="go wide" data-lec="${sig.id}">Siguiente: ${esc(sig.n)}</button><button class="plano" data-fuera="1">Dejarlo por hoy</button>` : '<button class="go wide" data-fuera="1">Terminar</button>'}</div></div>`; S = null; }
// Barra de herramientas: siempre a mano, también mientras suena
function herramientas() {
  const mic = S.parte === 1 ? S.conMic : !S.sinMic, b = (id, ic, t, x = '') => `<button data-h="${id}" ${x}>${ic}<span>${t}</span></button>`, h = root.querySelector('.herr');
  h.innerHTML = b('vel', `<b>${S.bpm}</b>`, 'Velocidad', `aria-expanded="${!!S.velo}"`)+b('metro', Ico('metro'), 'Metrónomo', `aria-pressed="${S.metro}"`)+(S.parte ? b('mic', Ico('mic'), 'Micrófono', `aria-pressed="${mic}"`) : '')+b('ac', DIAG, 'Acordes')+b('tip', Ico('text'), 'Consejo');
  const v = $('cu-vel'), r = v.querySelector('input'), muda = n => { vel(n); r.value = S.bpm; h.querySelector('b').textContent = S.bpm; }; r.value = S.bpm; r.oninput = () => muda(+r.value); for (const x of v.querySelectorAll('[data-v]')) x.onclick = () => muda(S.bpm+ +x.dataset.v);
  h.onclick = e => { const k = e.target.closest('button')?.dataset.h; if (!k) return; if (k === 'ac' || k === 'tip') return panel(k); if (k === 'vel') { S.velo = !S.velo; v.hidden = !S.velo; } else { if (k === 'metro') S.metro = !S.metro; else if (S.parte === 1) S.conMic = !S.conMic; else S.sinMic = !S.sinMic; pon(g => g.a = { metro:S.metro, conMic:S.conMic, sinMic:S.sinMic }); if (k === 'mic') { if (P) para(); return pinta(); } } herramientas(); };
}
const DIAG = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4zM9.300 4v16M14.700 4v16M4 9.300h16M4 14.700h16"/><circle cx="9.300" cy="12" r="1.600" fill="currentColor"/><circle cx="14.700" cy="6.700" r="1.600" fill="currentColor"/></svg>';
function panel(k) {
  if (P) { para(); pinta(); } const { l } = S, u = L.U.find(u => u.id === l.u), A = [...new Map(L.acordes(l).map(a => { const p = post(a[0]); return [p.n, p]; })).values()]; $('t-curso').textContent = k === 'ac' ? 'Acordes de este ritmo' : l.n;
  $('cu-aj2').innerHTML = k === 'ac' ? `<div class="acs">${A.map(p => `<div><b>${esc(p.n)}</b>${C.fret({ f:p.f }, p.n)}</div>`).join('')}</div>` : `<p>${esc(l.t)}</p>${leyenda(l)}<p class="soft nota2">${l.nota || u?.nota ? esc(l.nota || u.nota)+' ' : ''}Oigo cuándo tocas, no si vas hacia arriba o hacia abajo, ni si el acorde es el correcto. Con auriculares solo sé si vas regular.</p>`; Panel.abre('p-curso');
}
function vel(b) { b = Math.max(30, Math.min(Math.max(200, S.l.max+20), Math.round(b))); if (P && !P.corr) { const p = pos(); P.spp = 60/b/S.l.s; P.t0 = Sonido.ctx().currentTime-p*P.spp; } S.bpm = b; pon(g => g.v[S.l.id] = S.bpm); }
function marca() { pon(g => { const h = g.h[S.l.id] ||= [0,0,0,0]; h[S.parte] = 1; }); }
// Acorde que toca en una casilla, contando desde el principio de la progresión
function acordeEn(k) { const A = L.acordes(S.l), n = A.reduce((s, a) => s+a[1], 0); let t = mod(Math.floor(k/S.l.s), n), i = 0; while (t >= A[i][1]) t -= A[i++][1]; return i; }
function cara(k) { const e = $('cu-k'); if (!e) return; const A = L.acordes(S.l), i = acordeEn(k), p = post(A[i][0]), d = post(A[(i+1)%A.length][0]); if (e.dataset.i === String(i)) return; e.dataset.i = i; e.innerHTML = `${C.fret({ f:p.f }, p.n)}<div><b>${esc(p.n)}</b><p class="soft">${d.n === p.n ? '' : 'Después, '+esc(d.n)}</p></div>`; }

/* ---------- Sonido ---------- */
let golpeB = null; function golpe(cu, v) { const a = Sonido.ctx(); if (golpeB?.sampleRate !== a.sampleRate) { const n = Math.round(a.sampleRate*.09), d = (golpeB = a.createBuffer(1, n, a.sampleRate)).getChannelData(0); for (let i = 0; i < n; i++) { const s = i/a.sampleRate; d[i] = Math.sin(2*Math.PI*170*s)*Math.exp(-s*55)+(Math.random()-.5)*.7*Math.exp(-s*160); } } nodo(golpeB, cu, v); }
let clicB = null; const vivos = new Set(); function nodo(b, cu, v) { const a = Sonido.ctx(), s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(a.destination); s.start(cu); vivos.add(s); s.onended = () => vivos.delete(s); }
function clicSuave(cu, fuerte) { const a = Sonido.ctx(); if (clicB?.sampleRate !== a.sampleRate) { const o = Golpes.onda(a.sampleRate); (clicB = a.createBuffer(1, o.length, a.sampleRate)).copyToChannel(o, 0); } nodo(clicB, cu, fuerte ? .8 : .55); }
function cuerdas(ms, cu, dur, v, arriba) { (arriba ? [...ms].reverse().slice(0, 4) : ms).forEach((m, j) => Sonido.at(m, 'guitarra', cu+j*(arriba ? .009 : .012), dur, v)); }
function casilla(k, cu) { // lo que suena en la casilla k
  const l = S.l, K = L.casillas(l.p), j = mod(k, K.length), c = K[j]; if (c === '-') return; const T = 60/S.bpm, sin = S.parte === 2, p = post(L.acordes(l)[acordeEn(k)][0]), f = p.f.map(x => x < 0 ? -1 : x+(p.cej || 0));
  if (l.ded) { const bajo = f.findIndex(x => x >= 0), alto = l.ima ?? 3, da = (s, fr, v) => Sonido.at(AFIN[s]+fr, 'guitarra', cu, Math.max(.5, T*1.8), v), solo = S.parte === 1 ? L.palmas(l).includes(j) : false;
    for (const x of c) { if (solo && (l.pal === 'dedos') === !/[pq]/.test(x)) continue; if (x === 'p') sin ? da(1, 0, .4) : da(bajo, f[bajo], .4); else if (x === 'q') sin ? da(0, 0, .36) : p.q ? da(p.q[0], p.q[1]+(p.cej || 0), .36) : da(bajo, f[bajo], .36); else { const s = alto+'ima'.indexOf(x); da(s, sin ? 0 : Math.max(0, f[s]), .24); } } return; }
  const ms = f.map((x, s) => x < 0 ? -1 : AFIN[s]+x).filter(m => m > 0), mudo = sin || c === 'x'; if (/[gG]/.test(c)) golpe(cu, c === 'G' ? .5 : .4); if (c === 'g') return;
  const arriba = /^[Uu]/.test(c), v = c.length === 2 ? .15 : { D:.3, G:.3, U:.26, d:.18, u:.14, x:.17 }[c]; let hasta = 1; while (hasta < l.s*2 && K[(j+hasta)%K.length] === '-') hasta++; cuerdas(ms, cu, mudo ? .03 : hasta*T/l.s, mudo ? v*.7 : v, arriba);
}
const pos = () => (Sonido.ctx().currentTime-P.t0)/P.spp;
function monta(corr) { const l = S.l, a = Sonido.ctx(), pre = l.c === 12 ? 6 : l.c === 2 ? 4 : l.c, spp = 60/S.bpm/l.s; P = { corr, pre, spp, t0:a.currentTime+.15+pre*l.s*spp, k:0, clic:-pre, clics:[], ult:-1, desde:performance.now(), n:L.casillas(l.p).length }; }
function suena() { para(); if (S.fin) pinta(); monta(null);  Sonido.musica(true); botones(); P.reloj = setInterval(prog, 40); prog(); P.raf = requestAnimationFrame(luz); }
function prog() { // programa lo que suena en los próximos 180 ms
  if (!P) return; const a = Sonido.ctx(), l = S.l, lim = pos()+.18/P.spp, fin = P.corr?.casillas ?? Infinity;
  while (P.clic*l.s <= lim && P.clic*l.s < fin) { const w = P.t0+P.clic*l.s*P.spp, prin = mod(P.clic, l.c) === 0, fu = l.c === 12 ? L.palmas({ ...l, pal:'acentos' }).includes(mod(P.clic, 12)) : prin; if (w > a.currentTime-.03) { const cu = Math.max(w, a.currentTime); if (P.corr) { clicSuave(cu, fu); if (P.clic < 0) P.clics.push(cu); P.ecos.push(cu); } else if (S.metro || P.clic < 0) Sonido.click(cu, fu); } P.clic++; }
  const oye = P.corr ? P.corr.guia : S.notas || S.parte === 1; while (P.k <= lim && P.k < fin) { const w = P.t0+P.k*P.spp; if (oye && w > a.currentTime-.05) P.corr || S.parte !== 1 ? casilla(P.k, Math.max(w, a.currentTime)) : palmada(P.k, Math.max(w, a.currentTime)); P.k++; }
  if (P.corr && pos() > fin+.35/P.spp) acaba();
}
function palmada(k, cu) { const l = S.l, j = mod(k, P.n); if (l.pal === 'dedos') casilla(k, cu); if (L.palmas(l).includes(j)) { nodo(aplauso(), cu, .5); } }
let palB = null; function aplauso() { const a = Sonido.ctx(); if (palB?.sampleRate !== a.sampleRate) { const n = Math.round(a.sampleRate*.07), d = (palB = a.createBuffer(1, n, a.sampleRate)).getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { const s = i/a.sampleRate, r = Math.random()*2-1; y += (r-y)*.45; d[i] = y*(Math.exp(-s*90)+.4*Math.exp(-Math.abs(s-.012)*400)); } } return palB; }
function luz() { if (!P) return; const p = Math.floor((reloj(performance.now())-P.t0)/P.spp+.02); // la luz va con lo que ya se oye, no con lo que está por salir
  if (p !== P.ult) { P.ult = p; root.querySelectorAll('.cas.on').forEach(e => e.classList.remove('on')); if (p >= 0 && !(P.corr && p >= P.corr.casillas)) { root.querySelector(`[data-k="${mod(p, P.n)}"]`)?.classList.add('on'); cara(p); } const r = $('cu-r'); r.classList.toggle('cta', p < 0); r.textContent = p < 0 ? Math.ceil(-p/S.l.s) : '';
    if (!P.corr && S.parte === 0 && p === P.n) { marca(); boton('cu-go', 'Seguir', () => ir(1)); boton('cu-b2', 'Parar', () => { para(); pinta(); }); } } P.raf = requestAnimationFrame(luz); }
function para() { turno++; if (!P) return; clearInterval(P.reloj); cancelAnimationFrame(P.raf); if (S) { S.seg += (performance.now()-P.desde)/1000; if (S.seg >= 10) { Oido.add({ e:'inst', i:'curso.'+(S.l.cancion ? 'cancion' : S.l.id), s:Math.round(S.seg) }); S.seg = 0; } } P.corr?.cierra?.(); P = null; for (const s of vivos) try { s.stop(); } catch {} vivos.clear(); Sonido.stop(); Sonido.musica(false); }

/* ---------- Corrección ---------- */
// Momento del toque en el reloj del audio que se está oyendo, para que el retraso del altavoz no cuente
function reloj(ts) { const a = Sonido.ctx(), o = a.getOutputTimestamp?.(); if (o?.performanceTime > 0) { const t = o.contextTime+(ts-o.performanceTime)/1000; if (Math.abs(t-a.currentTime) < .6) return t; } return a.currentTime-(a.outputLatency || a.baseLatency || 0)-Math.max(0, performance.now()-ts)/1000; }
function palma(ts) { if (P?.corr?.toques) P.corr.toques.push(reloj(ts)); const e = $('cu-pad'); e.classList.remove('ya'); void e.offsetWidth; e.classList.add('ya'); }
function sinMicro(t) { if (!S) return; Aviso(t); if (S.parte === 1) S.conMic = false; else S.sinMic = true; pinta(); } // se sigue sin él
async function corrige() {
  para(); const mio = turno, l = S.l, n = L.casillas(l.p).length, vueltas = Math.max(2, Math.ceil(16*l.s/n)), corr = { casillas:n*vueltas, vueltas }; if (S.fin) pinta();
  if (S.parte === 1 && !S.conMic) { corr.toques = []; corr.guia = !!l.ded; }
  else { if (typeof AudioWorkletNode !== 'function') return sinMicro('Este navegador no me deja escucharte. Toca encima y dime tú si te sale.'); let h; try { h = await Sonido.mic(); } catch (e) { return sinMicro(Sonido.micError(e)); } if (mio !== turno || !S) return h.close();
    try { const a = h.ac; if (!a.golpes) { await a.audioWorklet.addModule('golpes.js'); a.golpes = true; } if (mio !== turno || !S) return h.close(); const src = a.createMediaStreamSource(h.st), w = new AudioWorkletNode(a, 'golpes', { numberOfInputs:1, numberOfOutputs:1 }), z = a.createGain(); z.gain.value = 0; corr.h = []; corr.c = []; corr.sr = a.sampleRate; w.port.onmessage = e => { corr.t ??= e.data[0]; corr.h.push(...e.data[1]); corr.c.push(...e.data[2]); }; src.connect(w).connect(z).connect(a.destination); corr.cierra = () => { src.disconnect(); w.disconnect(); w.port.onmessage = null; h.close(); }; }
    catch (e) { console.warn(e); h.close(); return sinMicro('No he podido preparar la escucha. Toca encima y dime tú si te sale.'); } }
  monta(corr); P.ecos = []; Sonido.musica(true); botones(); if (corr.toques) $('cu-pad').focus({ preventScroll:true }); P.reloj = setInterval(prog, 40); prog(); P.raf = requestAnimationFrame(luz);
}
function acaba() {
  const l = S.l, { corr, t0, spp, clics, ecos, n } = P, K = L.casillas(l.p), pal = S.parte === 1 ? new Set(L.palmas(l)) : null, esp = []; for (let k = 0; k < corr.casillas; k++) if (pal ? pal.has(k%n) : K[k%n] !== '-') esp.push({ t:t0+k*spp, k:k%n });
  let oido, lat = 0; if (corr.toques) oido = corr.toques; else { const dt = Golpes.B/corr.sr, o = corr.t || 0; lat = Golpes.retardo(corr.c, dt, clics.map(t => t-o)); const pico = t => { let m = 0; for (let i = Math.max(0, Math.round((t-.02)/dt)); i < Math.round((t+.08)/dt) && i < corr.h.length; i++) m = Math.max(m, corr.h[i]); return m; };
    const eco = lat === null ? null : { t:ecos.map(t => t-o+lat), n:Golpes.mediana(clics.map(t => pico(t-o+lat))) }; oido = Golpes.ataques(corr.h, dt, { eco, junto:Math.min(.07, spp*.45) }).map(a => a[0]+o); }
  oido = oido.filter(t => t > t0-spp*.6); const j = Golpes.juzga(esp, oido, spp, lat); para(); if (j.oidos && j.pct >= META) marca(); pinta(); S.fin = j; resultado(j, !!corr.toques);
}
function resultado(j, toque) { // una sola cosa que mejorar
  const l = S.l, r = $('cu-r'), nada = !j.oidos || j.oidos < j.total*.15, bien = !nada && j.pct >= META, T = { bien:'', antes:'antes', tarde:'tarde', falta:'falta' }; let t;
  if (nada) t = toque ? 'No he visto ningún toque. Da uno en cada círculo.' : 'Casi no te he oído. Acércate y toca un poco más fuerte.';
  else { for (const k in j.por) { const e = root.querySelector(`[data-k="${k}"]`); e.classList.add('r-'+j.por[k]); e.querySelector('u').textContent = T[j.por[k]]; }
    const malos = Object.entries(j.por).filter(x => x[1] !== 'bien'), M = { falta:'Se te escapa', antes:'Te adelantas en', tarde:'Llegas tarde en' }, m = malos.find(x => x[1] === 'falta') || malos[0];
    t = j.exacto && Math.abs(j.sesgo) > .03 && malos.length > 1 ? `Vas un poco ${j.sesgo < 0 ? 'adelantado al' : 'por detrás del'} pulso.`.replace('adelantado al', 'por delante del') : m ? `${M[m[1]]} ${sitio(l, +m[0])}.` : j.sobra > 1 ? 'Has dado golpes de más.' : bien ? 'Todo en su sitio.' : 'Aún no va regular.'; }
  root.querySelector('.pmed h1').textContent = bien ? 'Muy bien' : nada ? 'Otra vez' : 'Casi'; root.querySelector('.que').textContent = nada ? t : `${j.r.filter(a => a.v === 'bien').length} de ${j.total} a tiempo. ${t}`; r.textContent = '';
  if (bien) { boton('cu-go', 'Seguir', avanza); boton('cu-b2', 'Repetir', corrige); }
  else { const lento = !nada && S.bpm > 44; boton('cu-go', lento ? 'Repetir más despacio' : 'Repetir', () => { if (lento) { vel(Math.max(40, S.bpm*.85)); herramientas(); } corrige(); }); boton('cu-b2', 'Seguir de todos modos', () => S.parte < 3 ? ir(S.parte+1) : fuera()); }
}
addEventListener('keydown', e => { if (!S || root.hidden || /SELECT|INPUT|BUTTON/.test(e.target.tagName) || e.key !== ' ') return; e.preventDefault(); if (e.repeat) return; if (P?.corr?.toques) palma(e.timeStamp); else $('cu-go')?.click(); });
function cierra() { para(); S = null; document.body.classList.remove('ses'); }
return { tarjeta, cierra, portada, deCancion, abierto:() => !!S, alSalir(f) { volver = f; }, practica(s) { pedida = s; if (location.hash === '#tocar') Curso.entra(); else location.hash = '#tocar'; }, entra() { if (!pedida) return false; const s = pedida; pedida = null; queueMicrotask(() => lec(deCancion(s))); return true; } };
})();
