// Ritmo de guitarra: propone un rasgueo según el compás y la velocidad, y deja oírlo y cambiarlo
const Ritmo = (() => {
const $ = i => document.getElementById(i), C = Canciones;
// D abajo con acento, d abajo, u arriba, x apagado, - la mano pasa sin tocar. Cada letra es medio tiempo (en 6 tiempos, uno entero)
const POR = { 4:[['D-du-udu','Pop rock'],['D-duD-du','Pop básico'],['D-d-D-d-','Negras'],['D-du-ud-','Folk'],['D-ud-udu','Rock'],['-u-u-u-u','Reggae'],['Dxxudxxu','Funk apagado']], 3:[['D-d-d-','Vals'],['D-dudu','Vals movido']], 6:[['DddDdd','Balada'],['D-dD-d','Balada tranquila'],['DduDdu','Balada con subidas']], 2:[['D-d-','Marcha'],['D-du','Polca']] };
const nom = { D:'abajo, fuerte', d:'abajo', u:'arriba', x:'apagado', '-':'sin tocar' }, limpio = s => typeof s.ritmo === 'string' && s.ritmo.length === largo(s) && /^[Ddux-]+$/.test(s.ritmo) ? s.ritmo : null;
const largo = s => s.bpb === 6 ? 6 : s.bpb*2, sugiere = s => s.bpb !== 4 ? POR[s.bpb][0][0] : s.bpm >= 140 ? 'D-d-D-d-' : s.bpm < 80 ? 'D-duD-du' : 'D-du-udu';
const de = s => limpio(s) || sugiere(s), propio = s => !!limpio(s);
const FL = { D:'<path d="M6 2v15M1.500 12.500L6 17l4.500-4.500" stroke-width="3"/>', d:'<path d="M6 4v13M2 13l4 4 4-4" stroke-width="2"/>', u:'<path d="M6 16V3M2 7l4-4 4 4" stroke-width="2"/>', x:'<path d="M2.500 6l7 7M9.500 6l-7 7" stroke-width="2"/>', '-':'<circle cx="6" cy="10" r="1" fill="currentColor" stroke="none" opacity=".55"/>' };
const flecha = c => `<svg viewBox="0 0 12 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${FL[c]}</svg>`;
const mini = p => `<span class="mr">${[...p].map(flecha).join('')}</span>`, lee = p => [...p].map(c => nom[c]).join(', ');

/* ---------- Panel ---------- */
let id = null, n = 0, cita = 0, luces = [];
const guarda = p => { const s = C.song(); if (p) s.ritmo = p; else delete s.ritmo; C.save(); pinta(); };
function pinta() {
  const s = C.song(), p = de(s), mio = propio(s), paso = s.bpb === 6 ? 1 : 2, L = POR[s.bpb];
  $('ri-c').innerHTML = [...p].map((c, i) => `<button data-p="${i}" class="${i%paso ? '' : 'pu'}" aria-label="${i%paso ? 'Y' : 'Tiempo '+(i/paso+1)}: ${nom[c]}. Cambiar">${flecha(c)}<small>${i%paso ? 'y' : i/paso+1}</small></button>`).join('');
  $('ri-n').className = 'soft nota'+(mio ? '' : ' sug'); $('ri-n').innerHTML = mio ? 'Este ritmo lo has elegido tú.' : '<b>Sugerencia de Batuta.</b> No es el ritmo original de la canción: lo propongo por el compás y la velocidad. Si sabes el de verdad, elígelo abajo o toca una flecha para cambiarla.';
  $('ri-s').hidden = !mio; $('ri-p').hidden = !C.seq()?.some(Boolean); $('ri-l').innerHTML = L.map(([x, t]) => `<button data-r="${x}" aria-pressed="${x === p}">${mini(x)}${t}</button>`).join('');
  $('ri-b').textContent = s.bpm || '–'; $('ri-e').textContent = !s.bpm ? 'No sé la velocidad de esta canción. Lo oirás a 90.' : s.info?.est ? 'Velocidad estimada por ordenador. Corrígela si no cuadra.' : ''; for (const b of $('p-ritmo').querySelectorAll('[data-b]')) b.disabled = !s.lines; $('ri-o').innerHTML = Ico(id ? 'pause' : 'play')+(id ? 'Parar' : 'Escuchar el ritmo'); Lector.titulo();
}
$('p-ritmo').addEventListener('click', e => { const d = e.target.closest('button')?.dataset, s = C.song(); if (!d) return;
  if (d.p != null) { const o = 'Ddux-', p = [...de(s)]; p[d.p] = o[(o.indexOf(p[d.p])+1)%5]; guarda(p.join('')); $('ri-c').querySelector(`[data-p="${d.p}"]`)?.focus(); } else if (d.r) guarda(d.r === sugiere(s) ? null : d.r);
  else if (d.b) { s.bpm = Math.max(40, Math.min(240, Math.round(s.bpm || 90) + +d.b)); if (s.info) delete s.info.est; C.save(); pinta(); } });
$('ri-s').onclick = () => guarda(null); $('ri-o').onclick = () => id ? para() : suena();
$('p-ritmo').addEventListener('close', para); $('ri-p').onclick = () => { Panel.cierra(); Curso.practica(C.song()); };

/* ---------- Oírlo, con los acordes de la canción ---------- */
function suena() {
  if (C.playing()) C.toggle(); const a = Sonido.ctx(), voces = C.voces(); n = 0; cita = a.currentTime+.12; luces = [];
  id = setInterval(() => { const s = C.song(), p = de(s), T = 60/(s.bpm || 90)/(s.bpb === 6 ? 1 : 2);
    while (cita < a.currentTime+.18) { const i = n%p.length, c = p[i], v = voces[Math.floor(n/p.length)%voces.length]; if (i % (s.bpb === 6 ? 3 : 2) === 0) Sonido.click(cita, i === 0);
      if (c !== '-') { const q = c === 'u' ? [...v].reverse().slice(0, 4) : v; q.forEach((m, j) => Sonido.at(m, 'guitarra', cita+j*(c === 'u' ? .009 : .013), c === 'x' ? .035 : T*1.7, ({ D:.3, d:.2, u:.15, x:.17 })[c])); } luces.push([cita, i]); cita += T; n++; }
    let k = null; while (luces.length && luces[0][0] <= a.currentTime) k = luces.shift()[1]; if (k != null) { $('ri-c').querySelector('.on')?.classList.remove('on'); $('ri-c').children[k]?.classList.add('on'); } }, 25); pinta();
}
function para() { if (!id) return; clearInterval(id); id = null; Sonido.stop(); pinta(); }
return { de, propio, mini, lee, pinta, para, abre() { pinta(); Panel.abre('p-ritmo'); } };
})();
