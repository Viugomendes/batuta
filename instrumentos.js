// Teclado, guitarra y batería para tocar encima de una canción, con dedos, ratón o el teclado del ordenador
const Instrumentos = (() => {
const C = Canciones, mod = (a, n = 12) => ((a%n)+n)%n, esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';'), lim = (v, a, b) => Math.max(a, Math.min(b, v));
const ES = ['Do','Do#','Re','Mib','Mi','Fa','Fa#','Sol','Lab','La','Sib','Si'], EN = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'], nn = p => (C.opt.nota === 'en' ? EN : ES)[mod(p)], BLANCAS = [0,2,4,5,7,9,11], AFIN = [40,45,50,55,59,64];
const TODOS = [['piano','Teclado'],['guitarra','Guitarra'],['bateria','Batería']], TAMBOR = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="10" rx="8" ry="3.500"/><path d="M4 10v7c0 2 3.500 3.500 8 3.500s8-1.500 8-3.500v-7M9 6L4 2.500M15 6l5-3.500"/></svg>', ico = k => k === 'bateria' ? TAMBOR : Ico(k === 'piano' ? 'keys' : 'guitar');
const pf = Object.assign({ k:'piano', vol:.8, pedal:false, sigue:true, gm:'acordes' }, Datos.get('instr', {})), guarda = () => Datos.set('instr', pf);
const box = document.createElement('section'); box.id = 'instr'; box.hidden = true; box.setAttribute('aria-label', 'Instrumentos'); document.body.append(box);
const q = s => box.querySelector(s); let vista = null, listo = false, reloj, elegido = null, desde = 48, traste = 0;
const dedos = new Map(), sonando = new Map(); // dedo -> tecla; tecla -> voz

const enCancion = () => !document.getElementById('s-canciones').hidden;
const acorde = () => elegido || C.acorde();
function abre(k) { if (k) pf.k = k; guarda(); box.hidden = false; document.body.classList.add('toca'); lugar(); pinta(); clearInterval(reloj); reloj = setInterval(() => { lugar(); vista?.acorde?.(); }, 90); }
function cierra() { if (box.hidden) return; suelta(); clearInterval(reloj); box.hidden = true; box.innerHTML = ''; vista = null; elegido = null; document.body.classList.remove('toca','encan'); }
const lugar = () => { document.body.classList.toggle('encan', enCancion()); document.body.style.setProperty('--instr', box.offsetHeight+'px'); };
function pinta() {
  suelta(); listo = false; const k = pf.k; box.innerHTML = `<div class="ih"><div class="it">${TODOS.map(([i, n]) => `<button data-ins="${i}" aria-pressed="${i === k}">${ico(i)}<span>${n}</span></button>`).join('')}</div><label class="iv">${Ico('sound')}<input type="range" min="0" max="1" step=".05" value="${pf.vol}" aria-label="Volumen del instrumento"></label><button class="icon" data-fuera aria-label="Cerrar instrumentos">${Ico('x')}</button></div><div class="io"></div><div class="is"></div>`;
  q('.iv input').oninput = e => { pf.vol = +e.target.value; Sonido.volVivo(pf.vol); guarda(); }; Sonido.volVivo(pf.vol); vista = VISTAS[k](); carga(k); lugar();
}
async function carga(k) { const s = q('.is'); s.classList.add('cargando'); s.setAttribute('aria-busy', 'true'); try { await Sonido.vivo(k); if (box.hidden || pf.k !== k) return; listo = true; s.classList.remove('cargando'); s.removeAttribute('aria-busy'); } catch (e) { console.warn(e); if (!box.hidden && pf.k === k) Aviso('No he podido cargar los sonidos. Comprueba la conexión y vuelve a abrir el instrumento.'); } }
const toca = (id, n, v = 1) => { if (!listo) return; sonando.get(id)?.para(.02); sonando.set(id, Sonido.golpe(pf.k, n, v)); };
const calla = (id, t) => { sonando.get(id)?.para(t); sonando.delete(id); };
function suelta() { for (const v of sonando.values()) v.para(.05); sonando.clear(); dedos.clear(); teclas.clear(); }
const luz = (id, on) => box.querySelectorAll(`[data-t="${id}"]`).forEach(e => e.classList.toggle('on', on));

/* ---------- Teclado ---------- */
function piano() {
  const ancho = box.clientWidth-24, n = lim(Math.round(ancho/50), 8, 29), oct = Math.ceil(n/7), W = 40, H = lim(180/(ancho/n/W), 100, 190); desde = lim(desde, 36, Math.max(36, 96-12*oct)); let w = '', b = '', i = 0, fin = desde;
  for (let m = desde; i < n || !BLANCAS.includes(mod(m)); m++) { if (BLANCAS.includes(mod(m))) { if (i >= n) break; w += `<g data-t="${m}" class="bl"><rect x="${i*W+1}" y="1" width="${W-2}" height="${H-2}" rx="5"/><text x="${i*W+W/2}" y="${H-10}" text-anchor="middle">${mod(m) || C.opt.view === 'p' ? nn(m) : nn(m)+(Math.floor(m/12)-1)}</text></g>`; i++; fin = m; } else if (i < n) b += `<rect data-t="${m}" class="ne" x="${i*W-12}" y="1" width="24" height="${H*.6}" rx="4"/>`; }
  q('.io').innerHTML = `<div class="step"><button data-oc="-12" aria-label="Más grave" ${desde <= 36 ? 'disabled' : ''}>−</button><span class="fr">${nn(desde)}${Math.floor(desde/12)-1} a ${nn(fin)}${Math.floor(fin/12)-1}</span><button data-oc="12" aria-label="Más agudo" ${desde+12*oct >= 96 ? 'disabled' : ''}>+</button></div><button data-pedal aria-pressed="${pf.pedal}">Pedal</button>${enCancion() ? `<button data-sigue aria-pressed="${pf.sigue}">Marcar el acorde</button><strong class="ia fr"></strong>` : ''}<span class="soft teclas">Teclado del ordenador: de la A a la Ñ</span>`;
  q('.is').innerHTML = `<svg class="pno" viewBox="0 0 ${n*W} ${H}" role="group" aria-label="Teclado">${w}${b}</svg>`;
  let antes = null; return { codigo(c) { const i = ['KeyA','KeyW','KeyS','KeyE','KeyD','KeyF','KeyT','KeyG','KeyY','KeyH','KeyU','KeyJ','KeyK','KeyO','KeyL','KeyP','Semicolon'].indexOf(c); if (i < 0) return null; return String(desde+(n > 21 ? 12 : 0)+i); },
    pulsa(id) { if (+id > 101) return; toca(id, +id); luz(id, true); }, deja(id) { luz(id, false); if (!pf.pedal) calla(id, .09); }, mueve:true,
    acorde() { const a = enCancion() && pf.sigue ? acorde() : null, k = a ? a.r+a.q : ''; if (k === antes) return; antes = k; const S = new Set(a ? Q[a.q][0].map(x => mod(a.r+x)) : []); if (q('.ia')) q('.ia').textContent = a ? a.n : ''; for (const e of box.querySelectorAll('.pno [data-t]')) { e.classList.toggle('ac', S.has(mod(+e.dataset.t))); e.classList.toggle('ra', !!a && mod(+e.dataset.t) === a.r); } } };
}

/* ---------- Guitarra: acordes para rasguear, o mástil nota a nota ---------- */
const BASE = [[0,''],[2,''],[4,''],[5,''],[7,''],[9,''],[9,'m'],[2,'m'],[4,'m'],[11,'m']];
function guitarra() {
  const modos = `<div class="chips"><button data-gm="acordes" aria-pressed="${pf.gm === 'acordes'}">Acordes</button><button data-gm="mastil" aria-pressed="${pf.gm === 'mastil'}">Mástil</button></div>`;
  return pf.gm === 'mastil' ? mastil(modos) : rasgueo(modos);
}
function rasgueo(modos) {
  const song = enCancion() ? C.acordes() : [], L = song.length ? song : BASE.map(([r, q]) => ({ r, q, n:nn(r)+q })); if (!song.length) elegido ||= L[0]; else elegido = null; let f = [], base = 0, antes = null, sel = -1;
  q('.io').innerHTML = modos+`<div class="ichs">${song.length ? `<button data-a="-1">Seguir la canción</button>` : ''}${L.map((a, i) => `<button data-a="${i}">${esc(a.n)}</button>`).join('')}</div>`;
  q('.is').innerHTML = `<div class="ras"><div class="dib"></div><svg class="cds" viewBox="0 0 600 170" preserveAspectRatio="none" role="group" aria-label="Cuerdas: desliza para rasguear">${AFIN.map((_, s) => `<g data-t="c${s}"><rect x="${s*100}" y="0" width="100" height="170" fill="transparent"/><path d="M${s*100+50} 0V170" stroke-width="${7-s*.9}"/></g>`).join('')}</svg></div><p class="soft teclas">Desliza por las cuerdas para rasguear. Con el teclado: números para el acorde y flechas ↓ ↑ para rasguear.</p>`;
  const cual = () => sel < 0 && song.length ? C.acorde() : L[Math.max(0, sel)];
  const v = { cuerdas:true, acorde() { const a = cual(), k = a ? a.r+a.q+a.n+C.song().capo+sel+JSON.stringify(C.song().formas || '')+JSON.stringify(C.opt.formas || '') : '-'; if (k === antes) return; antes = k; base = song.length ? C.song().capo : 0; f = a ? C.guitar(mod(a.r-base), a.q, song.length ? undefined : null).f : []; q('.dib').innerHTML = a ? `<b class="fr">${esc(a.n)}</b>${C.fret({ f }, a.n)}${base ? `<small>Cejilla ${base}</small>` : ''}` : '<b class="fr">–</b>'; box.querySelectorAll('[data-a]').forEach(e => e.setAttribute('aria-pressed', +e.dataset.a === sel)); f.forEach((x, s) => box.querySelector(`[data-t="c${s}"]`).classList.toggle('muda', x < 0)); },
    pulsa(id) { const s = +id[1]; if (!(f[s] >= 0)) return; toca(id, AFIN[s]+base+f[s], .8); const e = q(`[data-t="${id}"]`); e.classList.remove('vib'); void e.getBoundingClientRect(); e.classList.add('vib'); }, deja() {},
    elige(i) { sel = i; elegido = i < 0 ? null : L[i]; v.acorde(); }, rasga(abajo) { const c = [0,1,2,3,4,5].filter(s => f[s] >= 0); (abajo ? c : c.reverse()).forEach((s, i) => setTimeout(() => vista === v && v.pulsa('c'+s), i*14)); },
    codigo(c) { const m = c.match(/^Digit(\d)$/); if (m) { const i = +m[1]-1; if (i < 0 && song.length) v.elige(-1); else if (L[i]) v.elige(i); return ''; } if (c === 'ArrowDown' || c === 'ArrowUp') { v.rasga(c === 'ArrowDown'); return ''; } return null; } };
  if (!song.length) sel = L.findIndex(x => x.r === elegido.r && x.q === elegido.q); v.acorde(); return v;
}
function mastil(modos) {
  const ancho = box.clientWidth-24, n = lim(Math.floor(ancho/58), 5, 13), W = 60, G = 28; traste = lim(traste, 0, 13-n); let s = '', antes = null; const y = c => 20+(5-c)*G; // la 6ª abajo, como en la tablatura
  for (let i = 0; i < n; i++) { const t = traste+i; if (t) s += `<path class="tr" d="M${(i+1)*W} 6V${5*G+34}"/>`; if ([3,5,7,9].includes(t)) s += `<circle class="pt" cx="${i*W+W/2}" cy="${20+2.5*G}" r="6"/>`; if (t === 12) s += `<circle class="pt" cx="${i*W+W/2}" cy="${20+1.5*G}" r="6"/><circle class="pt" cx="${i*W+W/2}" cy="${20+3.5*G}" r="6"/>`; s += `<text x="${i*W+W/2}" y="${5*G+52}" text-anchor="middle">${t || 'Al aire'}</text>`; if (!t) s += `<path class="cj" d="M${W} 6V${5*G+34}"/>`; }
  for (let c = 0; c < 6; c++) { s += `<path class="cd" d="M0 ${y(c)}H${n*W}" stroke-width="${4-c*.5}"/>`; for (let i = 0; i < n; i++) s += `<g data-t="m${c}-${traste+i}"><rect x="${i*W}" y="${y(c)-G/2}" width="${W}" height="${G}" fill="transparent"/><circle cx="${i*W+W/2}" cy="${y(c)}" r="12"/><text class="no" x="${i*W+W/2}" y="${y(c)+4}" text-anchor="middle">${nn(AFIN[c]+traste+i)}</text></g>`; }
  q('.io').innerHTML = modos+(n < 13 ? `<div class="step"><button data-tr="-1" aria-label="Hacia la cejuela" ${traste ? '' : 'disabled'}>−</button><span class="fr">Trastes ${traste} a ${traste+n-1}</span><button data-tr="1" aria-label="Hacia el cuerpo" ${traste < 13-n ? '' : 'disabled'}>+</button></div>` : '')+(enCancion() ? `<button data-sigue aria-pressed="${pf.sigue}">Marcar el acorde</button><strong class="ia fr"></strong>` : '');
  q('.is').innerHTML = `<svg class="mas" viewBox="0 0 ${n*W} ${5*G+60}" role="group" aria-label="Mástil">${s}</svg>`;
  return { mueve:true, pulsa(id) { const [c, t] = id.slice(1).split('-').map(Number); toca('c'+c, AFIN[c]+t, .85); luz(id, true); }, deja(id) { luz(id, false); }, codigo:() => null,
    acorde() { const a = enCancion() && pf.sigue ? acorde() : null, k = a ? a.r+a.q : ''; if (k === antes) return; antes = k; const S = new Set(a ? Q[a.q][0].map(x => mod(a.r+x)) : []); if (q('.ia')) q('.ia').textContent = a ? a.n : ''; for (const e of box.querySelectorAll('.mas [data-t]')) { const [c, t] = e.dataset.t.slice(1).split('-').map(Number), p = mod(AFIN[c]+t); e.classList.toggle('ac', S.has(p)); e.classList.toggle('ra', !!a && p === a.r); } } };
}

/* ---------- Batería ---------- */
const PIEZAS = [ // id, nombre, tecla, centro x, y, radio x, y, plato
  ['crash','Crash','A',110,62,92,42,1],['ride','Ride','L',600,70,92,42,1],['charles','Charles','S',86,176,78,34,1],['abierto','Abierto','G',86,246,78,30,1],
  ['tomagudo','Tom agudo','J',272,72,64,52,0],['tomgrave','Tom grave','K',430,80,70,56,0],['caja','Caja','D',250,212,78,58,0],['bombo','Bombo','F',412,222,76,68,0],['aro','Aro','H',590,206,58,42,0]];
function bateria() {
  q('.io').innerHTML = '<span class="soft teclas">Teclado del ordenador: la letra de cada pieza</span>';
  q('.is').innerHTML = `<svg class="bat" viewBox="0 0 700 296" role="group" aria-label="Batería">${PIEZAS.map(([id, n, k, x, y, a, b, p]) => `<g data-t="${id}" class="${p ? 'pl' : 'ta'}" role="button" aria-label="${n}"><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>${p ? `<ellipse class="in" cx="${x}" cy="${y}" rx="${a*.3}" ry="${b*.3}"/>` : `<ellipse class="in" cx="${x}" cy="${y}" rx="${a-10}" ry="${b-9}"/>`}<text x="${x}" y="${y+6}" text-anchor="middle">${n}</text><text class="tk1" x="${p ? x+a-20 : x}" y="${p ? y+6 : y+b-15}" text-anchor="middle">${k}</text></g>`).join('')}</svg>`;
  return { pulsa(id) { if (id === 'charles') calla('abierto', .02); toca(id, id, .92+Math.random()*.08); luz(id, true); }, deja(id) { setTimeout(() => luz(id, false), 70); }, codigo(c) { return PIEZAS.find(p => 'Key'+p[2] === c)?.[0] ?? null; } };
}
const VISTAS = { piano, guitarra, bateria };

/* ---------- Dedos, ratón y teclado ---------- */
const bajo = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('#instr [data-t]')?.dataset.t ?? null;
SinLupa(box, '.is');
box.addEventListener('pointerdown', e => { if (!vista || !e.target.closest('.is svg')) return; if (e.pointerType === 'mouse' && e.button) return; const id = bajo(e); if (id == null) return; e.preventDefault(); try { e.target.releasePointerCapture(e.pointerId); } catch {} dedos.set(e.pointerId, { id, x:e.clientX }); vista.pulsa(id); });
addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d || !vista) return;
  if (vista.cuerdas) { const r = q('.cds')?.getBoundingClientRect(); if (!r) return; const w = r.width/6, a = (d.x-r.left)/w, b = (e.clientX-r.left)/w, S = [0,1,2,3,4,5].filter(s => (a < s+.5) !== (b < s+.5)); d.x = e.clientX; (b > a ? S : S.reverse()).forEach(s => vista.pulsa('c'+s)); return; } // cada cuerda que cruza el dedo, aunque vaya rápido
  if (!vista.mueve) return; const id = bajo(e); if (id === d.id) return; if (d.id != null) vista.deja(d.id); d.id = id; if (id != null) vista.pulsa(id); });
const alza = e => { const d = dedos.get(e.pointerId); if (!d) return; dedos.delete(e.pointerId); if (d.id != null) vista?.deja(d.id); }; addEventListener('pointerup', alza); addEventListener('pointercancel', alza);
const teclas = new Map(), escribe = e => /TEXTAREA|SELECT/.test(e.target.tagName) || e.target.tagName === 'INPUT' && e.target.type !== 'range';
addEventListener('keydown', e => { if (box.hidden || !vista || e.ctrlKey || e.metaKey || e.altKey || escribe(e)) return; if (/^Arrow/.test(e.code) && e.target.tagName === 'INPUT') return; if (e.repeat && teclas.has(e.code)) return e.preventDefault(); const id = vista.codigo(e.code); if (id == null) return; e.preventDefault(); teclas.set(e.code, id); if (id) vista.pulsa(id); });
addEventListener('keyup', e => { const id = teclas.get(e.code); if (id == null) return; teclas.delete(e.code); if (id) vista?.deja(id); });
addEventListener('blur', () => { for (const id of [...teclas.values(), ...[...dedos.values()].map(d => d.id)]) if (id) vista?.deja(id); teclas.clear(); dedos.clear(); });
box.addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!d) return;
  if (d.ins) { pf.k = d.ins; guarda(); pinta(); } else if ('fuera' in d) cierra(); else if (d.oc) { desde += +d.oc; suelta(); vista = piano(); vista.acorde(); } else if (d.tr) { traste += +d.tr; suelta(); vista = guitarra(); vista.acorde(); } else if (d.gm) { pf.gm = d.gm; guarda(); suelta(); elegido = null; vista = guitarra(); }
  else if ('pedal' in d) { pf.pedal = !pf.pedal; guarda(); b.setAttribute('aria-pressed', pf.pedal); if (!pf.pedal) for (const id of [...sonando.keys()]) if (![...dedos.values()].some(x => x.id === id)) calla(id, .09); } else if ('sigue' in d) { pf.sigue = !pf.sigue; guarda(); b.setAttribute('aria-pressed', pf.sigue); } else if (d.a) vista.elige(+d.a); });
let ancho = innerWidth; addEventListener('resize', () => { if (!box.hidden && innerWidth !== ancho) { ancho = innerWidth; pinta(); } });
C.alAbrir.push(() => { if (!box.hidden && enCancion()) { elegido = null; pinta(); } });
document.addEventListener('click', e => { const k = e.target.closest('[data-instr]')?.dataset.instr; if (k != null) { Panel.cierra(); abre(k); } });
return { abre, cierra, ico, lista:TODOS };
})();
