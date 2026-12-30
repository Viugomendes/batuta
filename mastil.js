// Formas de acordes: elegir la de una canción, el diccionario y la introducción al sistema CAGED
const Mastil = (() => {
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';'), mod = (a, n = 12) => ((a%n)+n)%n, C = Canciones, F = Formas;
const NES = ['Do','Do#','Re','Mib','Mi','Fa','Fa#','Sol','Lab','La','Sib','Si'], NEN = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'], OES = { 1:'Reb', 3:'Re#', 6:'Solb', 8:'Sol#', 10:'La#' }, OEN = { 1:'Db', 3:'D#', 6:'Gb', 8:'G#', 10:'A#' };
const en = () => C.opt.nota === 'en', nn = r => (en() ? NEN : NES)[mod(r)], otro = r => (en() ? OEN : OES)[mod(r)], fn = x => nn(F.LETRA[x]), dos = r => nn(r)+(otro(r) ? ' o '+otro(r) : '');
function notas(r, q) { // bien escritas: Fa# mayor lleva La#, no Sib
  const L = en() ? ['C','D','E','F','G','A','B'] : ['Do','Re','Mi','Fa','Sol','La','Si'], P = [0,2,4,5,7,9,11], g = { 0:0, 1:1, 2:1, 3:2, 4:2, 5:3, 6:4, 7:4, 8:4, 9:5, 10:6, 11:6 }, n = nn(r), b = L.findIndex(x => n.replace(/[#b]$/, '') === x);
  return Q[q][0].map(i => { const k = (b+(q === '7#9' && i === 3 ? 1 : q === 'dim7' && i === 9 ? 6 : g[i]))%7; let a = mod(r+i-P[k]); if (a > 6) a -= 12; return L[k]+(a > 0 ? '#' : 'b').repeat(Math.abs(a)); }).join(', ');
}
const suena = (...L) => Sonido.play(L.map((f, i) => [i*1.1, f.flatMap((x, s) => x < 0 ? [] : [F.AFIN[s]+x]), i === L.length-1 ? 2 : 1.05]), 'guitarra');
const pie = (r, x) => { const t = x.caged && !x.caged.traste ? 'Acorde abierto' : (x.caged ? `Forma de ${fn(x.caged.n)}, t` : 'T')+`raste ${x.traste}`; return t+(x.bajo == null ? '' : `, bajo en ${nn(x.bajo)}`); };
const rejilla = (r, L, id, n) => `<div class="fos">${L.map(x => `<button data-id="${x.id}" aria-pressed="${x.id === id}">${C.fret(x, `${n}: ${pie(r, x)}`)}<small>${esc(pie(r, x))}</small></button>`).join('')}</div>`;

/* ---------- Elegir la forma de un acorde de la canción ---------- */
let ac = null, deVer = false;
const habitual = (r, q) => C.guitar(r, q, null).id;
function formas(c, ver) { ac = c; deVer = !!ver; pintaF(); Panel.abre('p-formas'); C.strum(c); }
function pintaF() {
  const m = C.enMano(ac); const p = mod(m.r+C.song().capo), dem = [NES, NEN].some(N => m.n.startsWith(N[p])) ? otro(p) : nn(p); $('t-formas').textContent = 'Formas de '+m.n+(otro(p) && C.opt.nota !== 'num' ? ` (${dem})` : ''); $('fo-n').textContent = m.mano ? `Con la cejilla en el traste ${C.song().capo}, se toca como ${m.mano}. Los trastes se cuentan desde la cejilla.` : 'La que elijas se queda en esta canción.';
  $('fo-l').innerHTML = rejilla(m.r, m.L, m.id, m.n); $('fo-c').textContent = `Qué es «forma de ${fn('Mi')}»`; const ya = habitual(m.r, m.q) === m.id; $('fo-s').disabled = ya; $('fo-s').textContent = ya ? 'Sale así en todas' : 'Usar en todas'; $('fo-ok').textContent = deVer ? 'Volver' : 'Listo';
}
$('fo-l').onclick = e => { const id = e.target.closest('button')?.dataset.id; if (!id) return; C.ponForma(ac, id); const y = $('p-formas').scrollTop; pintaF(); $('p-formas').scrollTop = y; $('fo-l').querySelector(`[data-id="${id}"]`)?.focus({ preventScroll:true }); C.strum(ac); };
$('fo-s').onclick = () => { const m = C.enMano(ac); C.ponForma(ac, m.id, true); pintaF(); };
$('fo-ok').onclick = () => deVer ? Panel.abre('p-ver') : Panel.cierra();
$('fo-c').onclick = () => { Panel.cierra(); pedida = 'caged'; location.hash = '#tocar'; };

/* ---------- En Tocar ---------- */
const root = $('s-tocar'); let S = null, pedida = null, volver = () => {};
const fila = (d, t, s) => `<button class="filc" data-ma="${d}"><span><b>${t}</b><small>${s}</small></span>${Ico('next')}</button>`;
const tarjetas = () => fila('dic', 'Formas de acordes', 'Todas las maneras de poner cada acorde')+fila('caged', 'Sistema CAGED', hechos().length > 4 ? 'Terminado. Repásalo cuando quieras' : 'Cinco formas para tocar en todo el mástil');
const hechos = () => Datos.get('tk.caged', []), marca = k => { const h = hechos(); if (!h.includes(k)) Datos.set('tk.caged', [...h, k]); };
const doce = r => `<div class="doce" role="group" aria-label="Nota">${NES.map((_, i) => `<button data-r="${i}" aria-pressed="${i === r}">${nn(i)}${otro(i) ? `<small>${otro(i)}</small>` : ''}</button>`).join('')}</div>`;

/* ---------- Diccionario ---------- */
const TIPO = { '':'Mayor', m:'Menor', '7':'Séptima', maj7:'Séptima mayor', m7:'Menor séptima', sus4:'Sus4', sus2:'Sus2', add9:'Add9', '5':'Quinta', '6':'Sexta', m6:'Menor sexta', dim:'Disminuido', dim7:'Disminuido séptima', m7b5:'Semidisminuido', aug:'Aumentado', aug7:'Aumentado séptima', '9':'Novena', m9:'Menor novena', maj9:'Novena mayor', '69':'Seis nueve', '7sus4':'Séptima sus4', mmaj7:'Menor con séptima mayor', '7b9':'Séptima ♭9', '7#9':'Séptima ♯9', '11':'Oncena', m11:'Menor oncena', '13':'Trecena' };
function dic(r = Datos.get('tk.dic', {}).r ?? 0, q = Datos.get('tk.dic', {}).q ?? '') {
  if (!(q in TIPO) || !(q in Q)) q = ''; S = { t:'dic', r, q, id:habitual(r, q) }; Datos.set('tk.dic', { r, q }); document.body.classList.remove('ses'); const n = nn(r)+q;
  root.innerHTML = `<div class="curso dicc"><header class="cabs"><button class="icon" data-ma="sale" aria-label="Volver">${Ico('atras')}</button><div><h1>Formas de acordes</h1></div></header>${doce(r)}
  <label class="f"><span>Tipo</span><select id="di-q">${Object.entries(TIPO).filter(([k]) => k in Q).map(([k, v]) => `<option value="${k}"${k === q ? ' selected' : ''}>${v}${k ? ` (${nn(r)+k})` : ''}</option>`).join('')}</select></label>
  <div class="dcab"><h2>${esc(n)}</h2><p class="soft">${notas(r, q)}</p></div><div id="di-l"></div><div class="dpie"><button id="di-s"></button></div></div>`;
  $('di-q').onchange = e => { dic(r, e.target.value); $('di-q').focus(); }; $('di-s').onclick = () => { const k = r+'|'+q, o = { ...C.opt.formas }; if (S.id === F.lista(r, q)[0].id) delete o[k]; else o[k] = S.id; C.opt.formas = o; Datos.set('opt', C.opt); C.draw(); lis(); }; lis();
}
function lis() { const { r, q, id } = S, ya = habitual(r, q) === id; $('di-l').innerHTML = rejilla(r, F.lista(r, q), id, nn(r)+q); $('di-s').disabled = ya; $('di-s').textContent = ya ? 'Esta es la que sale en tus canciones' : 'Usar esta en mis canciones'; }

/* ---------- CAGED: un paso por pantalla ---------- */
const PASOS = ['Formas','Mover','Unir','Para qué','Practica'], col = n => F.ORDEN.indexOf(n);
function caged(p) { const h = hechos(); S = { t:'caged', p:p ?? (h.length > 4 ? 0 : Math.max(0, [0,1,2,3,4].findIndex(i => !h.includes(i)))), r:0, n:'Mi', k:2, i:0, ok:0 }; document.body.classList.add('ses'); Instrumentos.cierra(); pinta(); scrollTo(0, 0); }
const dib = (f, d, n) => C.fret({ f, d }, n), mini = (f, n, t, x = '') => `<button data-oye="${f.join()}" ${x}><b>${n}</b>${dib(f, null, n)}${t ? `<small>${t}</small>` : ''}</button>`;
const serie = r => F.ORDEN.map(n => ({ n, k:mod(r-F.LETRA[n]) })).sort((a, b) => a.k-b.k).map(x => ({ ...x, ...F.forma(x.n, x.k) })); // las cinco de un acorde, subiendo por el mástil
function mastil(L, i, r) { // mástil tumbado, con la 6.ª abajo como en la tablatura
  const T = Math.max(12, ...L.flatMap(x => x.f)), W = 360, x0 = 22, w = (W-x0-4)/T, y = s => 14+(5-s)*19, X = f => f ? x0+(f-.5)*w : 10; let s = '';
  const on = L[i].f.filter(f => f >= 0), a = Math.min(...on), z = Math.max(...on); s += `<rect x="${a ? x0+(a-1)*w : 0}" y="2" width="${(a ? z-a+1 : z)*w+(a ? 0 : x0)}" height="119" rx="9" fill="var(--suave)"/>`;
  for (let k = 0; k < 6; k++) s += `<path d="M${x0} ${y(k)}H${W-4}" stroke="currentColor" opacity=".45" stroke-width="${2.6-k*.3}"/>`; for (let f = 0; f <= T; f++) s += `<path d="M${x0+f*w} 14V109" stroke="currentColor" opacity="${f ? .35 : 1}" stroke-width="${f ? 1.2 : 4}"/>`+([3,5,7,9,12,15].includes(f) ? `<text x="${X(f)}" y="136" font-size="12" text-anchor="middle" fill="currentColor" opacity=".8">${f}</text>` : '');
  const D = new Map(); L.forEach((x, j) => x.f.forEach((f, k) => { if (f >= 0) D.set(k+'-'+f, D.get(k+'-'+f) || j === i); }));
  for (const [c, v] of D) { const [k, f] = c.split('-').map(Number), t = mod(F.AFIN[k]+f) === r; s += `<circle cx="${X(f)}" cy="${y(k)}" r="${v ? 8.5 : 5}" fill="${t ? '#FFC53D' : '#B88CF5'}" stroke="#2B1A45" stroke-width="1.4" opacity="${v ? 1 : .5}"/>`; }
  return `<svg class="neck" viewBox="0 0 ${W} 142" role="img" aria-label="Mástil con las cinco formas de ${nn(r)}. Destacada, la forma de ${fn(L[i].n)}">${s}</svg>`;
}
const CERCA = [F.forma('La', 3), F.forma('Re', 3), F.forma('Mi', 3)], LEJOS = [F.forma('Mi', 8), F.forma('Mi', 1), F.forma('Mi', 3)];
const V = [
() => ['Cinco formas', `Las letras de CAGED son ${en() ? 'los acordes C, A, G, E y D' : 'Do, La, Sol, Mi y Re en inglés'}. Con estos cinco acordes abiertos sale cualquier acorde mayor, en todo el mástil.`,
  `<div class="cinco">${F.ORDEN.map((n, i) => mini(F.forma(n, 0).f, fn(n), en() ? '' : 'CAGED'[i])).join('')}</div>`, 'Toca una para oírla.'],
() => { const x = F.forma(S.n, S.k); return ['Se mueven', S.k ? `Sube la forma y tapa con el índice lo que estaba al aire. Cada traste sube medio tono.` : 'Sin subir nada es el acorde abierto de siempre.',
  `<div class="elf" role="group" aria-label="Forma">${F.ORDEN.map(n => `<button data-f="${n}" aria-pressed="${n === S.n}">${fn(n)}</button>`).join('')}</div><div class="mov">${dib(x.f, x.d, nn(x.r))}<div><p class="soft">Forma de ${fn(S.n)}${S.k ? `, ${S.k} ${S.k > 1 ? 'trastes' : 'traste'} más arriba` : ', abierta'}</p><b>${nn(x.r)}</b>${otro(x.r) ? `<p class="soft">o ${otro(x.r)}</p>` : ''}</div></div><div class="step tras"><button data-k="-1" aria-label="Bajar un traste" ${S.k ? '' : 'disabled'}>−</button><output>${S.k ? 'Traste '+S.k : 'Abierto'}</output><button data-k="1" aria-label="Subir un traste" ${S.k > 11 ? 'disabled' : ''}>+</button></div>`, /Do|Sol|Re/.test(S.n) && S.k ? 'Entera cuesta. Lo normal es tocar solo tres o cuatro cuerdas.' : '']; },
() => { const L = serie(S.r), x = L[S.i]; return [`${nn(S.r)} por todo el mástil`, 'Es el mismo acorde cinco veces. Las formas se siguen siempre en el orden C, A, G, E, D, y cada una empieza donde acaba la anterior.',
  `${mastil(L, S.i, S.r)}<div class="step tras"><button data-i="-1" aria-label="Forma anterior">${Ico('atras')}</button><output>Forma de ${fn(x.n)}</output><button data-i="1" aria-label="Forma siguiente">${Ico('next')}</button></div>`, `En amarillo, cada ${nn(S.r)}. Con los menores funciona igual.`]; },
() => ['Para qué sirve', `Para no ir saltando. ${nn(0)}, ${nn(5)} y ${nn(7)} con una sola forma, y con tres:`,
  `<div class="comp"><div class="fcom"><h3>Solo la forma de ${fn('Mi')}</h3><p class="soft">La mano va del traste 1 al 10</p><button data-toca="LEJOS" aria-label="Oír con una sola forma">${Ico('sound')}</button><div class="tres">${LEJOS.map(x => mini(x.f, nn(x.r), '')).join('')}</div></div><div class="fcom"><h3>Con CAGED</h3><p class="soft">La mano se queda entre el 3 y el 6</p><button data-toca="CERCA" aria-label="Oír con tres formas">${Ico('sound')}</button><div class="tres">${CERCA.map((x, i) => mini(x.f, nn(x.r), 'Forma de '+fn(['La','Re','Mi'][i]))).join('')}</div></div></div>`,
  'También para sonar distinto a otra guitarra y para saber qué notas tienes cerca al improvisar.'],
() => { const x = S.q ||= pregunta(), d = S.res != null, bien = S.res === x.k, f = F.forma(x.n, x.k); return S.ok > 4 && !d ? ['Ya lo tienes', 'Ahora, con la guitarra.', `<div class="qui">${Quiro.svg('contento', 150)}</div><div class="filas">${fila2('cagedac', 'El mismo acorde en 5 formas')}${fila2('caged', 'La pentatónica alrededor de cada forma')}</div>`, ''] : [d ? bien ? 'Eso es' : `Es el ${x.k}` : `${dos(x.r)} con la forma de ${fn(x.n)}`, d ? `De ${fn(x.n)} a ${nn(x.r)} hay ${x.k} ${x.k > 1 ? 'trastes' : 'traste'}.` : '¿Cuántos trastes hay que subirla?',
  d ? `<div class="mov">${dib(f.f, f.d, nn(x.r))}</div>` : `<div class="mov">${dib(F.forma(x.n, 0).f, null, fn(x.n))}</div><div class="cuatro">${x.o.map(o => `<button data-res="${o}">${o}</button>`).join('')}</div>`, `${Math.min(5, S.ok)} de 5`]; }
];
const fila2 = (id, t) => `<button class="filc" data-ex="${id}"><span><b>${t}</b></span>${Ico('next')}</button>`;
let previa = '';
function pregunta() { // empieza por las dos formas que más se usan
  const N = S.ok < 3 ? ['Mi','La'] : F.ORDEN; let n, k; do { n = N[Math.floor(Math.random()*N.length)]; k = 1+Math.floor(Math.random()*9); } while (n+k === previa); previa = n+k;
  const o = new Set([k]); while (o.size < 4) { const x = k+Math.floor(Math.random()*9)-4; if (x > 0 && x < 12) o.add(x); } return { n, k, r:mod(F.LETRA[n]+k), o:[...o].sort((a, b) => a-b) };
}
function pinta() {
  const [t, q, h, nota] = V[S.p](), h5 = hechos(), fin = S.p === 4 && S.ok > 4 && S.res == null;
  root.innerHTML = `<div class="paso curso cag"><div class="pcab"><button class="icon" data-ma="sale" aria-label="Salir">${Ico('x')}</button><h2>Sistema CAGED</h2></div><div class="barra" role="group" aria-label="Pasos">${PASOS.map((x, i) => `<button data-paso="${i}" class="${h5.includes(i) ? 'ya' : ''}"${i === S.p ? ' aria-current="step"' : ''}><i></i>${x}</button>`).join('')}</div>
  <div class="pmed"><h1>${t}</h1><p class="que">${q}</p>${h}<p class="soft nota3">${nota}</p></div>
  <div class="ppie">${S.elige ? doce(S.r) : ''}${S.p < 4 ? '<button class="go wide" data-sigue="1">Seguir</button>' : S.res != null ? '<button class="go wide" data-sigue="1">Otra</button>' : fin ? '<button class="go wide" data-ma="sale">Terminar</button>' : ''}
  <div class="herr" role="group" aria-label="Herramientas"><button data-h="oye">${Ico('sound')}<span>Oír</span></button><button data-h="nota" aria-expanded="${!!S.elige}" ${S.p === 1 || S.p === 2 ? '' : 'disabled'}><b>${nn(S.p === 1 ? F.LETRA[S.n]+S.k : S.r)}</b><span>Acorde</span></button><button data-h="dic">${Ico('guitar')}<span>Todas las formas</span></button></div></div></div>`;
}
const ahora = () => S.p === 0 ? F.ORDEN.map(n => F.forma(n, 0).f) : S.p === 1 ? [F.forma(S.n, S.k).f] : S.p === 2 ? serie(S.r).map(x => x.f) : S.p === 3 ? CERCA.map(x => x.f) : [F.forma(S.q.n, S.res == null ? 0 : S.q.k).f];
const ir = p => { Sonido.stop(); S.p = p; S.elige = false; S.res = null; S.q = null; S.r = 0; S.i = 0; if (p === 4) S.ok = 0; pinta(); scrollTo(0, 0); };
root.addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!d) return;
  if (d.ma === 'sale') { cierra(); volver(); return scrollTo(0, 0); } if (d.ma === 'dic') { dic(); return scrollTo(0, 0); } if (d.ma === 'caged') return caged(); if (!S) return; if (d.ex) return cierra(false);
  if (S.t === 'dic') { if (d.r) { dic(+d.r, S.q); root.querySelector(`[data-r="${d.r}"]`).focus({ preventScroll:true }); } else if (d.id) { S.id = d.id; lis(); $('di-l').querySelector(`[data-id="${d.id}"]`).focus({ preventScroll:true }); suena(F.lee(d.id)); } return; }
  let foco = null; const suya = () => { pinta(); if (foco) root.querySelector(foco)?.focus({ preventScroll:true }); };
  if (d.paso) return ir(+d.paso); if (d.oye) return suena(d.oye.split(',').map(Number)); if (d.toca) return suena(...(d.toca === 'CERCA' ? CERCA : LEJOS).map(x => x.f));
  if (d.sigue) { if (S.p < 4) { marca(S.p); return ir(S.p+1); } S.q = S.res = null; return pinta(); }
  if (d.h === 'dic') { const r = S.p === 1 ? mod(F.LETRA[S.n]+S.k) : S.r; dic(r, ''); return scrollTo(0, 0); } if (d.h === 'oye') return suena(...ahora()); if (d.h === 'nota') { S.elige = !S.elige; foco = '[data-h=nota]'; return suya(); }
  if (d.f) { S.n = d.f; foco = `[data-f="${d.f}"]`; } else if (d.k) { S.k += +d.k; foco = `[data-k="${d.k}"]`; } else if (d.i) { S.i = mod(S.i+ +d.i, 5); foco = `[data-i="${d.i}"]`; } else if (d.r) { if (S.p === 1) S.k = mod(+d.r-F.LETRA[S.n]); else { S.r = +d.r; S.i = 0; } S.elige = false; foco = '[data-h=nota]'; }
  else if (d.res) { S.res = +d.res; if (S.res === S.q.k) S.ok++; if (S.ok > 4) marca(4); foco = '[data-sigue]'; } else return;
  suya(); suena(S.p === 2 ? serie(S.r)[S.i].f : S.p === 4 ? F.forma(S.q.n, S.q.k).f : F.forma(S.n, S.k).f); });
function cierra(limpia = true) { if (!S) return; S = null; Sonido.stop(); if (limpia) document.body.classList.remove('ses'); }
return { formas, tarjetas, pie, cierra, alSalir(f) { volver = f; }, entra() { if (!pedida) return false; pedida = null; queueMicrotask(() => caged()); return true; } };
})();
