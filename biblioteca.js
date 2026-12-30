// Tus canciones y tus listas
window.Biblioteca = (() => {
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';'), C = Canciones, DENTRO = /claude/.test(location.hostname);
const todas = () => Datos.get('songs', []), listas = () => C.listas(), n = x => x === 1 ? '1 canción' : x+' canciones';
let ver = null, filtro = '', cual = null, para = null; // ver: lista abierta; cual: canción o lista del panel; para: canción que estrena una lista
const casa = (s, q) => Cifra.norma(s.title+' '+(s.info?.artista || '')).includes(Cifra.norma(q)), alfa = (a, b) => a.localeCompare(b, 'es', { sensitivity:'base', numeric:true });
const falta = s => s.lines && !s.lines.length && !s.docs?.length, min = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2, '0');
const ficha = s => { const t = C.tono(s); return `<i class="to"${t ? ` style="--h:${t.h}"` : ''}>${t ? esc(t.n) : Ico(s.docs?.length ? 'foto' : 'song')}</i><span><b>${esc(s.title)}</b><small>${esc([s.info?.artista, s.lines ? falta(s) ? 'Falta la cifra' : '' : min(s.dur || 0)].filter(Boolean).join(' · ')) || 'Sin artista'}</small></span>`; };
function cambia(id, f) { const L = listas(), l = L.find(x => x.id === id); if (l) { f(l, L); C.guardaL(L); } pinta(); }

/* ---------- Pantalla ---------- */
function pinta() {
  const a = todas(), L = listas(), l = L.find(x => x.id === ver); if (!l) ver = null; $('nosongs').hidden = !!a.length; $('biblio').hidden = !a.length; if (!a.length) return;
  const x0 = $('chl').scrollLeft; $('chl').innerHTML = `<button data-l="" aria-pressed="${!l}"><b>Todas</b><small>${n(a.length)}</small></button>`+L.map(x => `<button data-l="${esc(x.id)}" aria-pressed="${x === l}"><b>${esc(x.nombre)}</b><small>${n(C.enLista(x).length)}</small></button>`).join('')+`<button data-nueva>${Ico('plus')}<b>Nueva lista</b></button>`; $('chl').scrollLeft = x0;
  $('lcab').hidden = !l; $('fil').hidden = !!l || a.length < 2; const v = l ? C.enLista(l) : orden(a.filter(s => casa(s, filtro)));
  if (l) $('lcab').innerHTML = `<h2>${esc(l.nombre)}</h2><button class="icon" data-ops aria-label="Opciones de la lista ${esc(l.nombre)}">${Ico('more')}</button><div class="row">${v.length ? `<button class="go" data-toca>${Ico('play')}Tocar</button>` : ''}<button data-mete>${Ico('plus')}Elegir canciones</button></div>${v.some(falta) ? `<p class="soft">${v.filter(falta).length === 1 ? 'Falta 1 cifra' : `Faltan ${v.filter(falta).length} cifras`} de ${v.length}. <button class="plano" data-sigue>Añadir la siguiente</button></p>` : v.length > 1 ? '<p class="soft">Arrastra las rayas para cambiar el orden.</p>' : ''}`;
  $('songs').innerHTML = v.map((s, i) => `<div data-id="${esc(s.id)}">${l && v.length > 1 ? `<button class="icon asa" aria-label="Mover ${esc(s.title)}, puesto ${i+1} de ${v.length}. Usa las flechas arriba y abajo">${Ico('grip')}</button>` : ''}<button class="can" data-open>${ficha(s)}</button><button class="icon" data-mas aria-label="Opciones de ${esc(s.title)}">${Ico('more')}</button></div>`).join('') || `<p class="soft">${l ? 'Esta lista está vacía. Pulsa «Elegir canciones».' : 'Ninguna canción coincide.'}</p>`;
}
const orden = a => { const o = Datos.get('orden', 'rec'); return o === 'tit' ? [...a].sort((x, y) => alfa(x.title, y.title)) : o === 'art' ? [...a].sort((x, y) => alfa(x.info?.artista || '\uffff', y.info?.artista || '\uffff') || alfa(x.title, y.title)) : a; };
$('orden').value = Datos.get('orden', 'rec'); $('orden').onchange = e => { Datos.set('orden', e.target.value); pinta(); }; $('filtro').oninput = e => { filtro = e.target.value; pinta(); };
$('chl').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('nueva' in b.dataset) return editaLista(null); ver = b.dataset.l || null; pinta(); $('chl').querySelector('[aria-pressed=true]').scrollIntoView({ block:'nearest', inline:'nearest' }); };
$('lcab').onclick = async e => { const d = e.target.closest('button')?.dataset; if (!d) return; if ('ops' in d) editaLista(ver); else if ('mete' in d) elige(); else if ('sigue' in d) { C.cola(ver); await C.abre(C.enLista(listas().find(l => l.id === ver)).find(falta).id); } else if ('toca' in d) { C.cola(ver); await C.abre(C.enLista(listas().find(l => l.id === ver))[0].id); if (!falta(C.song())) Lector.open(); } };
$('songs').onclick = async e => { const b = e.target.closest('button'), id = b?.parentElement.dataset.id; if (!id) return; if ('open' in b.dataset) { C.cola(ver); await C.abre(id); } else if ('mas' in b.dataset) opciones(id); };

/* ---------- Ordenar arrastrando ---------- */
let m = null; const filas = () => [...$('songs').children], guarda = () => { const v = filas().map(f => f.dataset.id); cambia(ver, l => { const q = [...v]; l.ids = l.ids.map(i => v.includes(i) ? q.shift() : i); }); }; // las que aún no han llegado de otro dispositivo conservan su sitio
$('songs').addEventListener('pointerdown', e => { const a = e.target.closest('.asa'); if (!a || e.button) return; e.preventDefault(); a.setPointerCapture(e.pointerId); m = { f:a.parentElement, y:e.clientY, movida:false }; m.f.classList.add('va'); });
$('songs').addEventListener('pointermove', e => { if (!m) return; if (e.clientY < 90) scrollBy(0, -9); else if (e.clientY > innerHeight-130) scrollBy(0, 9);
  const medio = f => { const r = f.getBoundingClientRect(); return r.top+r.height/2; }; let o; // se apartan las demás: si se moviera la que se arrastra, perdería el dedo
  while ((o = m.f.nextElementSibling) && e.clientY > medio(o)) { m.f.before(o); m.movida = true; } while ((o = m.f.previousElementSibling) && e.clientY < medio(o)) { m.f.after(o); m.movida = true; } });
const suelta = () => { if (!m) return; m.f.classList.remove('va'); const x = m.movida; m = null; if (x) guarda(); }; for (const t of ['pointerup','pointercancel','lostpointercapture']) $('songs').addEventListener(t, suelta);
$('songs').addEventListener('keydown', e => { const a = e.target.closest('.asa'), d = { ArrowUp:-1, ArrowDown:1 }[e.key]; if (!a || !d) return; e.preventDefault(); const f = a.parentElement, o = d < 0 ? f.previousElementSibling : f.nextElementSibling, id = f.dataset.id; if (!o) return; d < 0 ? o.before(f) : o.after(f); guarda(); filas().find(x => x.dataset.id === id).querySelector('.asa').focus(); });

/* ---------- Opciones de una canción ---------- */
function opciones(id) { cual = id; const s = todas().find(x => x.id === id); $('t-cancion').textContent = s.title; $('k-art').textContent = s.info?.artista || ''; chips(); Panel.abre('p-cancion'); }
const chips = () => $('k-lis').innerHTML = listas().map(l => `<button data-l="${esc(l.id)}" aria-pressed="${l.ids.includes(cual)}">${l.ids.includes(cual) ? Ico('ok') : ''}${esc(l.nombre)}</button>`).join('')+`<button data-nueva>${Ico('plus')}Nueva lista</button>`;
$('k-lis').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('nueva' in b.dataset) return editaLista(null, cual); const id = b.dataset.l; pon(id, cual); chips(); [...$('k-lis').children].find(x => x.dataset.l === id)?.focus(); };
const pon = (id, cancion) => cambia(id, l => { const i = l.ids.indexOf(cancion); i < 0 ? l.ids.push(cancion) : l.ids.splice(i, 1); });
$('k-ed').onclick = async () => { await C.abre(cual); Repertorio.edita(); };
$('k-del').onclick = () => { const d = cual, a = todas(), i = a.findIndex(s => s.id === d), old = a[i]; Panel.cierra(); Datos.set('nube.dead', { ...Datos.get('nube.dead', {}), [d]:Date.now() }); Datos.set('songs', a.filter(s => s.id !== d)); pinta(); const t = setTimeout(() => { C.idb('readwrite', t => t.delete(d)).catch(() => {}); Pistas.olvida(d); Repertorio.olvida(old); }, 6500);
  Aviso('Canción borrada.', () => { clearTimeout(t); const b = todas(); b.splice(i, 0, { ...old, mod:Date.now() }); const g = Datos.get('nube.dead', {}); delete g[d]; Datos.set('nube.dead', g); Datos.set('songs', b); pinta(); }); };

/* ---------- Crear, cambiar y llenar listas ---------- */
function editaLista(id, cancion = null) { para = cancion; cual = id; const L = listas(), i = L.findIndex(l => l.id === id); $('t-lista').textContent = id ? 'Opciones de la lista' : 'Nueva lista'; $('ln').value = id ? L[i].nombre : ''; $('lok').textContent = id ? 'Guardar nombre' : 'Crear lista'; $('l-mas').hidden = !id; $('l-traer').hidden = !!id || !!cancion; $('l-izq').disabled = i <= 0; $('l-der').disabled = i >= L.length-1; Panel.abre('p-lista'); if (!id) $('ln').focus(); }
$('fl').onsubmit = e => { e.preventDefault(); const nombre = $('ln').value.trim().slice(0, 60); if (!nombre) return $('ln').focus(); if (cual) { cambia(cual, l => l.nombre = nombre); return Panel.cierra(); }
  const L = listas(), id = String(Date.now()); L.push({ id, nombre, ids:para ? [para] : [] }); C.guardaL(L); if (para) { Panel.cierra(); pinta(); return Aviso(`Lista «${nombre}» creada con esta canción.`); } ver = id; pinta(); elige(); };
const mueve = d => { cambia(cual, (l, L) => { const i = L.indexOf(l); L.splice(i, 1); L.splice(i+d, 0, l); }); editaLista(cual); }; $('l-izq').onclick = () => mueve(-1); $('l-der').onclick = () => mueve(1);
$('l-del').onclick = () => { const L = listas(), i = L.findIndex(l => l.id === cual), x = L[i]; L.splice(i, 1); C.guardaL(L); Panel.cierra(); pinta(); Aviso('Lista borrada. Sus canciones siguen aquí.', () => { const M = listas(); M.splice(i, 0, x); C.guardaL(M); pinta(); }); };
function elige() { $('t-elige').textContent = 'Canciones de «'+listas().find(l => l.id === ver).nombre+'»'; $('e-f').value = ''; $('e-f').parentElement.hidden = todas().length < 8; marca(); Panel.abre('p-elige'); }
function marca() { const l = listas().find(x => x.id === ver), a = todas().filter(s => casa(s, $('e-f').value)).sort((x, y) => alfa(x.title, y.title)); $('e-l').innerHTML = a.map(s => `<button class="can" data-pon="${esc(s.id)}" aria-pressed="${l.ids.includes(s.id)}">${ficha(s)}<i class="ck">${Ico('ok')}</i></button>`).join('') || '<p class="soft">Ninguna canción coincide.</p>'; }
$('e-f').oninput = marca; $('e-l').onclick = e => { const b = e.target.closest('[data-pon]'); if (!b) return; pon(ver, b.dataset.pon); b.setAttribute('aria-pressed', listas().find(l => l.id === ver).ids.includes(b.dataset.pon)); };

/* ---------- Traer una lista de Cifra Club: se pega su página, la app no la lee ---------- */
let trae = []; const dice = (t, bien) => { $('r-info').textContent = t; $('r-info').classList.toggle('bien', !!bien); };
const COMO = 'Pega el enlace de tu lista de Cifra Club o abre la lista en el navegador, copia la página entera (Ctrl+A y Ctrl+C) y pulsa Pegar. Llegan los títulos, los artistas y los enlaces. Las cifras se añaden después.';
const doc = h => new DOMParser().parseFromString(h || '', 'text/html');
const listasEnCurso = new Set();
function deLista(texto, html) { // el portapapeles guarda también los enlaces de la página
  const textos = e => { const o = [], w = e.ownerDocument.createTreeWalker(e, 4); while (w.nextNode() && o.length < 40) if (w.currentNode.data.trim()) o.push(w.currentNode.data.replace(/\s+/g, ' ').trim()); return o; };
  const L = Cifra.lista([...doc(html).querySelectorAll('a[href]')].map(a => { let href = ''; try { href = new URL(a.getAttribute('href'), 'https://www.cifraclub.com.br/').href; } catch {} return { href, textos:[a.textContent.replace(/\s+/g, ' '), ...textos(a), ...textos(a.closest('li,tr') || a.parentElement)] }; })); return L.length ? L : Cifra.listaTexto(texto);
}
function limpiaTraer() { trae = []; $('r-f').hidden = true; $('r-txt').hidden = true; $('r-txt').value = ''; dice(COMO); }
document.addEventListener('click', e => { if (e.target.closest('[data-panel=p-traer]')) limpiaTraer(); });
async function recibe({ texto = '', html = '', nombre = '', listaRemota = false }) {
  if (!Panel.abierto('p-traer')) { limpiaTraer(); Panel.abre('p-traer'); } trae = deLista(texto, html).map(x => ({ ...x, si:true })); $('r-f').hidden = !trae.length; $('r-txt').hidden = !!trae.length;
  if (!trae.length) {
    const url = Cifra.deListaEnlace(texto);
    if (url && CONFIG.scraperLista && !DENTRO) {
      if (listasEnCurso.has(url)) return;
      listasEnCurso.add(url); dice('Trayendo la lista de Cifra Club… puede tardar unos segundos.', 1);
      const c = new AbortController(); let t, d;
      try {
        t = setTimeout(() => c.abort(), 30000);
        const r = await fetch(CONFIG.scraperLista+'?url='+encodeURIComponent(url), { signal:c.signal });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        d = await r.json();
        if (!d?.html) throw new Error('La respuesta no contiene HTML.');
      } catch {
        d = null;
      } finally {
        if (t !== undefined) clearTimeout(t);
        listasEnCurso.delete(url);
      }
      if (d) return recibe({ texto:'', html:d.html, nombre:d.nombre || '', listaRemota:true });
      return dice('No encuentro canciones en lo que has copiado. Copia la página de la lista desde el navegador, no desde la app de Cifra Club. También puedes escribir una por línea: «Título - Artista». Si la lista es privada, el servidor no puede verla; usa su enlace público de «Compartilhar», o copia la página entera desde el navegador.');
    }
    return dice('No encuentro canciones en lo que has copiado. Copia la página de la lista desde el navegador, no desde la app de Cifra Club. También puedes escribir una por línea: «Título - Artista»'+(listaRemota ? '. Si la lista es privada, el servidor no puede verla; usa su enlace público de «Compartilhar», o copia la página entera desde el navegador.' : '')+'.');
  }
  const pagina = doc(html), esNombre = x => x && x.length < 61 && !/cifra ?club|cookies|datos|dados|men[uú]/i.test(x), titulo = e => e?.textContent.replace(/\s+/g, ' ').trim(), h1 = titulo(pagina.querySelector('h1')), h = [...pagina.querySelectorAll('h1,h2')].map(titulo).find(esNombre), nombreLista = listaRemota ? (esNombre(h1) ? h1 : nombre || h) : h || nombre;
  $('r-nom').value = nombreLista || 'Lista de Cifra Club'; dice(`He encontrado ${n(trae.length)}. Quita las que no quieras y ponle nombre a la lista.`, 1); filasTraer(); $('p-traer').scrollTop = 0;
}
function filasTraer() { $('r-l').innerHTML = trae.map((x, i) => `<button type="button" class="can" data-x="${i}" aria-pressed="${x.si}"><span><b>${esc(x.title)}</b><small>${esc(x.artista)}${Repertorio.guardadas(x).length ? ' · Ya la tienes' : ''}</small></span><i class="ck">${Ico('ok')}</i></button>`).join(''); cuentaTraer(); }
const cuentaTraer = () => { const k = trae.filter(x => x.si).length; $('r-ok').disabled = !k; $('r-ok').textContent = k ? `Crear lista con ${n(k)}` : 'Elige alguna canción'; };
$('r-l').onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const x = trae[b.dataset.x]; x.si = !x.si; b.setAttribute('aria-pressed', x.si); cuentaTraer(); };
$('r-pega').onclick = async () => { const p = await Repertorio.portapapeles(); if (!p) { $('r-txt').hidden = false; $('r-txt').focus(); return dice('El navegador no me deja leer lo copiado. Pégalo tú en el recuadro.'); } if (!p.texto.trim() && !p.html) return dice('No hay nada copiado.'); recibe(p); };
$('r-txt').addEventListener('paste', e => { const c = e.clipboardData; if (!c) return; e.preventDefault(); recibe({ texto:c.getData('text/plain'), html:c.getData('text/html') }); }); $('r-txt').onchange = e => { if (e.target.value.trim()) recibe({ texto:e.target.value }); };
$('r-f').onsubmit = e => { e.preventDefault(); const v = trae.filter(x => x.si), t = Date.now(), nuevas = [], ids = []; if (!v.length) return; const a = todas();
  v.forEach((x, i) => { const ya = Repertorio.guardadas(x)[0]; if (ya) { ids.push(ya.id); const s = a.find(s => s.id === ya.id); if (x.enlace && !s.info?.enlace) { s.info = { ...s.info, enlace:x.enlace }; s.mod = t; } return; } const id = `${t}-${i}`; ids.push(id); nuevas.push({ id, title:x.title, lines:[], tr:0, capo:0, bpb:4, shift:0, info:{ artista:x.artista, ...(x.enlace && { enlace:x.enlace }) }, mod:t }); });
  if (a.length+nuevas.length > 1000) return dice('No caben tantas canciones: el máximo son 1000 en total.'); if (!Datos.set('songs', [...nuevas, ...a])) return dice('No queda espacio en este navegador. No he creado la lista.');
  const L = listas(), nombre = $('r-nom').value.trim().slice(0, 60) || 'Lista de Cifra Club'; ver = String(t); L.push({ id:ver, nombre, ids:[...new Set(ids)] }); C.guardaL(L); if (C.vista() !== 'lista') C.ver(false); pinta(); limpiaTraer(); dice(`Lista «${nombre}» creada con ${n(new Set(ids).size)}. Si tienes otra, copia su página y pulsa Pegar.`, 1); $('p-traer').scrollTop = 0; };
pinta(); return { pinta, deLista, trae:recibe };
})();
