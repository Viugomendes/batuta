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

/* ---------- Portada ---------- */
const puntos = id => `<span class="cp4" aria-hidden="true">${[0,1,2,3].map(i => `<i class="${hechas(id)[i] ? 'si' : ''}"></i>`).join('')}</span>`;
function tarjeta() { const n = total(), l = siguiente(); return `<button class="cursot" data-curso="1"><span>${Ico('steps')}</span><b>Curso de ritmos</b><small>${n ? `${n} de ${L.todas.length} ritmos completos. Sigue con ${esc(l.n.toLowerCase())}.` : 'Rasgueos, punteo con los dedos, bossa nova y flamenco, paso a paso.'}</small></button>`; }
function portada() {
  para(); S = null; document.body.classList.remove('ses'); const sig = siguiente(), n = total(), M = canciones();
  root.innerHTML = `<div class="curso"><header class="cabs"><button class="icon" data-sale="1" aria-label="Volver a Tocar">${Ico('atras')}</button><div><h1>Curso de ritmos</h1><p class="soft">${n} de ${L.todas.length} completos</p></div></header>
  <button class="go wide" data-lec="${sig.id}">${n || cuantas(sig.id) ? 'Seguir' : 'Empezar'}: ${esc(sig.n)}</button>
  <p class="soft pq2">Cada ritmo va en cuatro partes: escuchar, palmear, tocar sin acordes y tocar con acordes. Puedes entrar en el que quieras.</p>
  <section class="cardc"><h2>El ritmo de una canción tuya</h2>${M.length ? `<p class="soft">Con sus acordes y su velocidad.</p><div class="row"><select id="cu-s" aria-label="Canción">${M.map(s => `<option value="${esc(s.id)}">${esc(s.title || 'Sin título')}</option>`).join('')}</select><button data-cancion="1">Practicar</button></div>` : '<p class="soft">Guarda una canción con acordes y podrás practicarla aquí.</p><a class="bt2" href="#canciones">Ir a Canciones</a>'}</section>
  ${L.U.map(u => `<h2>${esc(u.n)}</h2><p class="soft">${esc(u.g)}</p><div class="ejs">${u.l.map(l => `<button data-lec="${l.id}" aria-label="${esc(l.n)}. ${esc(l.g)} ${cuantas(l.id)} de 4 partes hechas"><b>${esc(l.n)}</b>${puntos(l.id)}<small>${esc(l.g)}</small></button>`).join('')}</div>`).join('')}</div>`;
}
root.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.curso) { portada(); scrollTo(0, 0); } else if (d.lec) lec(L.todas.find(l => l.id === d.lec)); else if (d.sale) { cierra(); volver(); scrollTo(0, 0); } else if (d.fuera) { portada(); scrollTo(0, 0); } else if (d.cancion) lec(deCancion(canciones().find(s => s.id === $('cu-s').value))); else if (S && d.parte) { S.parte = +d.parte; para(); pinta(); } });

/* ---------- Una canción convertida en lección ---------- */
function deCancion(s) {
  s = Object.assign({ tr:0, capo:0, bpb:4, shift:0 }, s); const N = ingles() ? ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'] : ['Do','Do#','Re','Mib','Mi','Fa','Fa#','Sol','Lab','La','Sib','Si'], cej = s.capo || 0;
  const ac = c => { const r = mod(c.r+s.tr, 12); return { n:N[r]+(c.l ?? c.q ?? ''), f:C.guitar(mod(r-cej, 12), c.q || '').f, cej }; }, run = []; const mete = (a, n) => { const u = run.at(-1); if (u && u[0].n === a.n) u[1] += n; else run.push([a, n]); };
  if (s.lines) for (const t of s.lines.flat()) { if (!t.c) continue; const a = ac(t.c); if (run.at(-1)?.[0].n !== a.n) run.push([a, s.bpb]); }
  else { const q = s.chords.slice(s.shift%s.bpb), n = Math.max(s.bpb, q.length-q.length%s.bpb); let u = q.find(Boolean); for (let i = 0; i < n; i++) { u = q[i] || u; mete(ac(u), 1); } }
  return { id:'s:'+s.id, n:s.title || 'Tu canción', cancion:1, c:s.bpb, s:s.bpb === 6 ? 1 : 2, p:Ritmo.de(s), ac:run, bpm:Math.round(s.bpm || 80), max:Math.round(s.bpm || 80), g:'', fu:s.bpb === 6 ? [0,3] : null,
    t:`${Ritmo.propio(s) ? 'Con el ritmo que elegiste para esta canción.' : 'El ritmo es una sugerencia de Batuta por el compás y la velocidad, no el original.'}${s.lines ? ' Cada acorde dura un compás, porque la letra no dice cuánto dura.' : ''}${cej ? ` Pon la cejilla en el traste ${cej}.` : ''}` };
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
function leyenda(l) { const K = L.casillas(l.p), o = []; if (S.parte === 1) return ''; if (l.ded) o.push('<b>p</b> pulgar, <b>i</b> índice, <b>m</b> medio, <b>a</b> anular'); else { if (K.some(c => /^[DU]$/.test(c)) && K.some(c => /^[du]$/.test(c))) o.push('Flecha gruesa: más fuerte'); if (K.includes('x')) o.push('Aspa: apagado'); if (K.some(c => /[gG]/.test(c))) o.push('Círculo: golpe en la tapa'); if (K.includes('da')) o.push('<b>a</b> anular, <b>m</b> medio, <b>i</b> índice'); } return o.length ? `<p class="soft ley">${o.join('. ')}.</p>` : ''; }
function sitio(l, k) { const n = L.casillas(l.p).length/(l.c*l.s), c = L.cuenta(l, k), t = L.cuenta(l, k-k%l.s), q = k%l.s ? `la «${c}» del ${t}` : 'el '+t; return n > 1 ? `${q}${n === 2 ? ` (${k < l.c*l.s ? 'primer' : 'segundo'} compás)` : ''}` : q; }

/* ---------- Pantalla de una lección ---------- */
const partes = l => ['Escuchar','Palmear', l.ded ? 'Al aire' : 'Apagado','Con acordes'];
function que(l) {
  const pal = l.pal || (l.ded ? 'pulgar' : 'todo');
  return ['Mira las casillas mientras suena y cuenta en voz alta.', { todo:'Palmea cada golpe del ritmo, sin guitarra.', acentos:'Palmea solo los acentos y cuenta los demás tiempos en voz alta.', pulgar:'Palmea donde entra el pulgar.', dedos:'Palmea donde entran los dedos. El bajo lo pone Batuta.' }[pal],
    l.ded ? 'Sin acordes: deja las cuerdas al aire y piensa solo en la mano derecha. El pulgar, en la 5.ª.' : 'Sin acordes: apoya la mano izquierda en las cuerdas, sin apretar, y piensa solo en la derecha.', 'Ahora con los acordes. Mira el siguiente antes de llegar.'][S.parte];
}
function lec(l) { para(); Instrumentos.cierra(); document.body.classList.add('ses'); const h = hechas(l.id), f = [0,1,2,3].find(i => !h[i]); S = { l, parte:f ?? 3, bpm:guardado().v[l.id] || l.bpm, metro:true, notas:true, conMic:false, seg:0 }; pinta(); scrollTo(0, 0); }
function pinta() {
  const { l, parte } = S, h = hechas(l.id), u = L.U.find(u => u.id === l.u), A = L.acordes(l), U = [...new Map(A.map(a => { const p = post(a[0]); return [p.n, p]; })).values()], corr = parte > 0, i = L.todas.findIndex(x => x.id === l.id), sig = L.todas[i+1]; S.fin = null;
  root.innerHTML = `<div class="tk curso"><div class="cab"><button class="icon" data-fuera="1" aria-label="Volver al curso">${Ico('x')}</button><h2>${esc(l.n)}</h2></div><p class="tip">${esc(l.t)}</p>
  <div class="pasos" role="group" aria-label="Partes">${partes(l).map((n, k) => `<button data-parte="${k}" aria-pressed="${k === parte}"${h[k] ? ` aria-label="${n}, hecha"` : ''}>${h[k] ? Ico('ok') : `<b>${k+1}</b>`}<span>${n}</span></button>`).join('')}</div>
  <p class="que">${que(l)}</p><div class="vis">${parte === 0 || parte === 3 ? '<div class="marc" id="cu-k"></div>' : ''}${rejilla(l)}${leyenda(l)}</div>
  ${parte === 1 ? `<button id="cu-pad" ${S.conMic ? 'hidden' : ''}>Palmea aquí</button>` : ''}<div id="cu-r" role="status"></div>
  <div class="tb"><button class="go" id="cu-go"></button>${corr ? `<button id="cu-co"></button>` : ''}</div>
  <div class="bpm"><button id="cu-m" aria-label="Más lento">−</button><p><b id="cu-b"></b><span class="soft"> tiempos por minuto</span></p><button id="cu-M" aria-label="Más rápido">+</button><input type="range" id="cu-s2" min="30" max="${Math.max(200, l.max+20)}" aria-label="Velocidad"></div>
  <div class="sw"><button id="cu-w1" aria-pressed="${S.metro}">${Ico('metro')}Metrónomo</button>${parte !== 1 ? `<button id="cu-w2" aria-pressed="${S.notas}">${Ico('sound')}Oír la guitarra</button>` : `<button id="cu-w3" aria-pressed="${S.conMic}">${Ico('mic')}Palmas de verdad</button>`}</div>
  <div class="card row listo"><p>${h[parte] ? 'Parte hecha. Repítela cuando quieras.' : parte ? `Se marca sola al corregirte con un ${META} % a tiempo, o márcala tú.` : 'Se marca sola tras escuchar una vuelta entera.'}</p>${h[parte] ? parte < 3 ? `<button data-parte="${parte+1}">Seguir: ${partes(l)[parte+1].toLowerCase()}</button>` : sig && !l.cancion ? `<button data-lec="${sig.id}">Seguir: ${esc(sig.n)}</button>` : '' : parte ? `<button id="cu-ok">${Ico('ok')}Me sale</button>` : ''}</div>
  <h3 class="tac">Acordes</h3><div class="acs">${U.map(p => `<div><b>${esc(p.n)}</b>${C.fret({ f:p.f }, p.n)}</div>`).join('')}</div>${u?.nota ? `<p class="soft nota2">${esc(u.nota)}</p>` : ''}</div>`;
  $('cu-go').onclick = () => P ? (para(), pinta()) : suena(); if (corr) $('cu-co').onclick = () => P ? (para(), pinta()) : corrige(); botones();
  $('cu-m').onclick = () => vel(S.bpm-2); $('cu-M').onclick = () => vel(S.bpm+2); $('cu-s2').oninput = e => vel(+e.target.value); vel(S.bpm);
  const alterna = (id, k, f) => { if ($(id)) $(id).onclick = () => { S[k] = !S[k]; $(id).setAttribute('aria-pressed', S[k]); f?.(); }; }; alterna('cu-w1', 'metro'); alterna('cu-w2', 'notas'); alterna('cu-w3', 'conMic', () => { para(); pinta(); });
  if ($('cu-ok')) $('cu-ok').onclick = () => { marca(); pinta(); }; const pad = $('cu-pad'); if (pad) { SinLupa(pad, '#cu-pad'); pad.onpointerdown = e => palma(e.timeStamp); pad.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); palma(e.timeStamp); } }; } cara(0);
}
function botones() { const c = P?.corr; $('cu-go').innerHTML = P && !c ? Ico('pause')+'Parar' : Ico('play')+(S.parte === 1 ? 'Oír el ritmo' : 'Tocar'); $('cu-go').hidden = !!c; if ($('cu-co')) { $('cu-co').hidden = !!P && !c; $('cu-co').innerHTML = c ? Ico('pause')+'Parar' : S.parte === 1 && !S.conMic ? Ico('ok')+'Probar' : Ico('mic')+'Corrígeme'; } for (const i of ['cu-m','cu-M','cu-s2']) $(i).disabled = !!c; }
function vel(b) { b = Math.max(30, Math.min(+$('cu-s2').max, Math.round(b))); if (P) { const p = pos(); P.spp = 60/b/S.l.s; P.t0 = Sonido.ctx().currentTime-p*P.spp; } S.bpm = b; $('cu-b').textContent = b; $('cu-s2').value = b; pon(g => g.v[S.l.id] = b); }
function marca() { pon(g => { const h = g.h[S.l.id] ||= [0,0,0,0]; h[S.parte] = 1; }); }
// Acorde que toca en una casilla, contando desde el principio de la progresión
function acordeEn(k) { const A = L.acordes(S.l), n = A.reduce((s, a) => s+a[1], 0); let t = mod(Math.floor(k/S.l.s), n), i = 0; while (t >= A[i][1]) t -= A[i++][1]; return i; }
function cara(k) { const e = $('cu-k'); if (!e) return; const A = L.acordes(S.l), i = acordeEn(k), c = a => { const p = post(a[0]); return `${esc(p.n)}${C.fret({ f:p.f }, p.n)}`; }, id = String(i); if (e.dataset.i === id) return; e.dataset.i = id; e.innerHTML = `<div><small>Ahora</small>${c(A[i])}</div><div><small>Después</small>${c(A[(i+1)%A.length])}</div>`; }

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
function suena() { para(); if (S.fin) pinta(); monta(null); Sonido.musica(true); botones(); P.reloj = setInterval(prog, 40); prog(); P.raf = requestAnimationFrame(luz); }
function prog() { // programa lo que suena en los próximos 180 ms
  if (!P) return; const a = Sonido.ctx(), l = S.l, lim = pos()+.18/P.spp, fin = P.corr?.casillas ?? Infinity;
  while (P.clic*l.s <= lim && P.clic*l.s < fin) { const w = P.t0+P.clic*l.s*P.spp, prin = mod(P.clic, l.c) === 0, fu = l.c === 12 ? L.palmas({ ...l, pal:'acentos' }).includes(mod(P.clic, 12)) : prin; if (w > a.currentTime-.03) { const cu = Math.max(w, a.currentTime); if (P.corr) { clicSuave(cu, fu); if (P.clic < 0) P.clics.push(cu); P.ecos.push(cu); } else if (S.metro || P.clic < 0) Sonido.click(cu, fu); } P.clic++; }
  const oye = P.corr ? P.corr.guia : S.notas || S.parte === 1; while (P.k <= lim && P.k < fin) { const w = P.t0+P.k*P.spp; if (oye && w > a.currentTime-.05) P.corr || S.parte !== 1 ? casilla(P.k, Math.max(w, a.currentTime)) : palmada(P.k, Math.max(w, a.currentTime)); P.k++; }
  if (P.corr && pos() > fin+.35/P.spp) acaba();
}
function palmada(k, cu) { const l = S.l, j = mod(k, P.n); if (l.pal === 'dedos') casilla(k, cu); if (L.palmas(l).includes(j)) { nodo(aplauso(), cu, .5); } }
let palB = null; function aplauso() { const a = Sonido.ctx(); if (palB?.sampleRate !== a.sampleRate) { const n = Math.round(a.sampleRate*.07), d = (palB = a.createBuffer(1, n, a.sampleRate)).getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { const s = i/a.sampleRate, r = Math.random()*2-1; y += (r-y)*.45; d[i] = y*(Math.exp(-s*90)+.4*Math.exp(-Math.abs(s-.012)*400)); } } return palB; }
function luz() { if (!P) return; const p = Math.floor(pos()+.02); if (p !== P.ult) { P.ult = p; root.querySelectorAll('.cas.on').forEach(e => e.classList.remove('on')); if (p >= 0 && !(P.corr && p >= P.corr.casillas)) { root.querySelector(`[data-k="${mod(p, P.n)}"]`)?.classList.add('on'); cara(p); } const r = $('cu-r'); if (P.corr) r.textContent = p < 0 ? `Entras en ${Math.ceil(-p/S.l.s)}` : 'Tu turno'; else if (p < 0) r.textContent = `Empieza en ${Math.ceil(-p/S.l.s)}`; else if (r.textContent && !S.fin) r.textContent = '';
    if (!P.corr && S.parte === 0 && p === P.n && !hechas(S.l.id)[0]) { marca(); const b = root.querySelector('.listo'); if (b) { b.innerHTML = '<p>Parte hecha.</p><button data-parte="1">Seguir: palmear</button>'; } } } P.raf = requestAnimationFrame(luz); }
function para() { turno++; if (!P) return; clearInterval(P.reloj); cancelAnimationFrame(P.raf); if (S) { S.seg += (performance.now()-P.desde)/1000; if (S.seg >= 10) { Oido.add({ e:'inst', i:'curso.'+(S.l.cancion ? 'cancion' : S.l.id), s:Math.round(S.seg) }); S.seg = 0; } } P.corr?.cierra?.(); P = null; for (const s of vivos) try { s.stop(); } catch {} vivos.clear(); Sonido.stop(); Sonido.musica(false); }

/* ---------- Corrección ---------- */
// Momento del toque en el reloj del audio que se está oyendo, para que el retraso del altavoz no cuente
function reloj(ts) { const a = Sonido.ctx(), o = a.getOutputTimestamp?.(); if (o?.performanceTime > 0) { const t = o.contextTime+(ts-o.performanceTime)/1000; if (Math.abs(t-a.currentTime) < .6) return t; } return a.currentTime-(a.outputLatency || a.baseLatency || 0)-Math.max(0, performance.now()-ts)/1000; }
function palma(ts) { if (P?.corr?.toques) P.corr.toques.push(reloj(ts)); const e = $('cu-pad'); e.classList.remove('ya'); void e.offsetWidth; e.classList.add('ya'); }
async function corrige() {
  para(); const mio = turno, l = S.l, n = L.casillas(l.p).length, vueltas = Math.max(2, Math.ceil(16*l.s/n)), corr = { casillas:n*vueltas, vueltas }; if (S.fin) pinta();
  if (S.parte === 1 && !S.conMic) { corr.toques = []; corr.guia = !!l.ded; }
  else { if (typeof AudioWorkletNode !== 'function') return Aviso('Este navegador no permite corregirte con el micrófono. Márcalo tú cuando te salga.'); let h; try { h = await Sonido.mic(); } catch (e) { return Aviso(Sonido.micError(e)); } if (mio !== turno || !S) return h.close();
    try { const a = h.ac; if (!a.golpes) { await a.audioWorklet.addModule('golpes.js'); a.golpes = true; } if (mio !== turno || !S) return h.close(); const src = a.createMediaStreamSource(h.st), w = new AudioWorkletNode(a, 'golpes', { numberOfInputs:1, numberOfOutputs:1 }), z = a.createGain(); z.gain.value = 0; corr.h = []; corr.c = []; corr.sr = a.sampleRate; w.port.onmessage = e => { corr.t ??= e.data[0]; corr.h.push(...e.data[1]); corr.c.push(...e.data[2]); }; src.connect(w).connect(z).connect(a.destination); corr.cierra = () => { src.disconnect(); w.disconnect(); w.port.onmessage = null; h.close(); }; }
    catch (e) { console.warn(e); h.close(); return Aviso('No he podido preparar la escucha. Márcalo tú cuando te salga.'); } }
  monta(corr); P.ecos = []; Sonido.musica(true); botones(); if (corr.toques) $('cu-pad').focus({ preventScroll:true }); P.reloj = setInterval(prog, 40); prog(); P.raf = requestAnimationFrame(luz);
}
function acaba() {
  const l = S.l, { corr, t0, spp, clics, ecos, n } = P, K = L.casillas(l.p), pal = S.parte === 1 ? new Set(L.palmas(l)) : null, esp = []; for (let k = 0; k < corr.casillas; k++) if (pal ? pal.has(k%n) : K[k%n] !== '-') esp.push({ t:t0+k*spp, k:k%n });
  let oido, lat = 0; if (corr.toques) oido = corr.toques; else { const dt = Golpes.B/corr.sr, o = corr.t || 0; lat = Golpes.retardo(corr.c, dt, clics.map(t => t-o)); const pico = t => { let m = 0; for (let i = Math.max(0, Math.round((t-.02)/dt)); i < Math.round((t+.08)/dt) && i < corr.h.length; i++) m = Math.max(m, corr.h[i]); return m; };
    const eco = lat === null ? null : { t:ecos.map(t => t-o+lat), n:Golpes.mediana(clics.map(t => pico(t-o+lat))) }; oido = Golpes.ataques(corr.h, dt, { eco, junto:Math.min(.07, spp*.45) }).map(a => a[0]+o); }
  oido = oido.filter(t => t > t0-spp*.6); const j = Golpes.juzga(esp, oido, spp, lat); para(); if (j.oidos && j.pct >= META) marca(); pinta(); S.fin = j; resultado(j, !!corr.toques);
}
function resultado(j, toque) {
  const l = S.l, r = $('cu-r'), T = { bien:'bien', antes:'antes', tarde:'tarde', falta:'falta' }; if (!j.oidos || j.oidos < j.total*.15) { r.innerHTML = `<div class="res2"><h3>${toque ? 'No has palmeado' : 'Casi no te he oído'}</h3><p>${toque ? 'Pulsa el botón grande en cada golpe marcado, o usa la barra espaciadora.' : 'Acerca el móvil a la guitarra, toca un poco más fuerte y repite.'}</p></div>`; return r.scrollIntoView({ block:'nearest', behavior:suave() }); }
  for (const k in j.por) { const e = root.querySelector(`[data-k="${k}"]`); e.classList.add('r-'+j.por[k]); e.querySelector('u').textContent = T[j.por[k]]; }
  const bien = j.r.filter(a => a.v === 'bien').length, ms = Math.round(Math.abs(j.sesgo)*100)*10, f = [], M = { falta:'Se te escapa', antes:'Te adelantas en', tarde:'Llegas tarde en' }, malos = Object.entries(j.por).filter(x => x[1] !== 'bien');
  if (j.exacto) f.push(Math.abs(j.sesgo) < .02 ? 'De media vas con el pulso.' : `De media vas ${j.sesgo < 0 ? 'adelantado' : 'atrasado'}: unas ${ms} milésimas.`.replace('adelantado', 'por delante').replace('atrasado', 'por detrás')); else f.push('No oigo el metrónomo por el micro, quizá porque llevas auriculares. Te digo si vas regular, pero no si vas siempre por delante o por detrás.');
  if (malos.length && malos.length <= Math.max(3, Object.keys(j.por).length/2)) for (const v of ['falta','antes','tarde']) { const s = malos.filter(x => x[1] === v).slice(0, 2).map(x => sitio(l, +x[0])); if (s.length) f.push(`${M[v]} ${s.join(' y ')}.`); }
  if (j.sobra > 1) f.push(`Han sonado ${j.sobra} golpes de más.`); if (j.pct < 50 && S.bpm > 40) f.push(`Prueba a ${Math.max(40, S.bpm-10)}, más despacio.`); else if (j.pct >= 90 && S.bpm < l.max) f.push(`Prueba a ${Math.min(l.max, S.bpm+6)}, un poco más rápido.`);
  r.innerHTML = `<div class="res2${j.pct >= META ? ' va' : ''}"><h3>${bien} de ${j.total} a tiempo</h3><p>${f.join(' ')}</p>${toque ? '' : '<p class="soft">Oigo cuándo tocas. No distingo bien si vas hacia arriba o hacia abajo, ni compruebo el acorde.</p>'}</div>`; r.scrollIntoView({ block:'nearest', behavior:suave() });
}
addEventListener('keydown', e => { if (!S || root.hidden || /SELECT|INPUT|BUTTON/.test(e.target.tagName) || e.key !== ' ') return; e.preventDefault(); if (e.repeat) return; if (P?.corr?.toques) palma(e.timeStamp); else (P?.corr ? $('cu-co') : $('cu-go')).click(); });
function cierra() { para(); S = null; document.body.classList.remove('ses'); }
return { tarjeta, cierra, portada, deCancion, abierto:() => !!S, alSalir(f) { volver = f; }, practica(s) { pedida = s; if (location.hash === '#tocar') Curso.entra(); else location.hash = '#tocar'; }, entra() { if (!pedida) return false; const s = pedida; pedida = null; lec(deCancion(s)); return true; } };
})();
