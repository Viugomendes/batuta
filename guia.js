// Guía de Batuta: Quiro cuenta qué se puede hacer y cómo, un tema por pantalla, y lleva al sitio para probarlo
const Guia = (() => {
const $ = i => document.getElementById(i), pulsa = s => document.querySelector(s)?.click();
const hay = () => Datos.get('songs', []).length > 0;
// Adónde lleva el botón de cada tema
const ir = (h, f) => { const ya = location.hash === h; if (!ya) { if (f) addEventListener('hashchange', () => f(), { once:true }); location.hash = h; } else f?.(); };
const biblio = f => ir('#canciones', () => { Canciones.ver(false); f?.(); });
const cancion = { b:() => hay() ? 'Elegir una canción' : 'Probar con un ejemplo', f:() => biblio(() => { if (!hay()) $('ejemplo').click(); }) };
const guitarra = s => () => ir('#tocar', () => { pulsa('#s-tocar [data-hm],#s-tocar [data-sale],#s-tocar [data-ma=sale]'); pulsa('#s-tocar [data-in=guitarra]'); pulsa('#s-tocar '+s); });

/* Cada tema: id, título, pose de Quiro, lo que dice, pasos, consejo y botón */
const G = [
['Canciones', 'song', [
  ['acordes', 'Sacar los acordes de una canción', 'escucha', 'Dame una canción y te digo sus acordes. Yo escucho y tú tocas.', ['En <b>Canciones</b>, pulsa <b>Añadir</b>.', 'Elige <b>Audio o vídeo</b> si tienes el archivo. Si no, pulsa <b>Escuchar</b> y pon la canción cerca del micrófono.', 'Cuando termine, verás los acordes compás a compás. Se iluminan mientras suena.'], 'A veces me equivoco, sobre todo con las séptimas. Toca un acorde para verlo y corregirlo.', { b:'Añadir una canción', f:() => biblio(() => Panel.abre('p-mas')) }],
  ['cifra', 'Guardar una letra con acordes', 'normal', '¿Ya tienes la letra con sus acordes? Pégala y la ordeno yo.', ['Copia la cifra entera, o su enlace de Cifra Club.', 'En <b>Canciones</b>, pulsa <b>Añadir</b> y elige <b>Letra y acordes</b>.', 'Pulsa <b>Pegar</b>. Si falta el título, escríbelo.', 'Dentro de la canción, <b>Avanzar</b> hace que la letra baje sola mientras tocas.'], 'También puedes añadir una captura, un PDF o una partitura desde el mismo botón.', { b:'Pegar una cifra', f:() => biblio(() => pulsa('#p-mas [data-panel=p-cifra]')) }],
  ['tono', 'Cambiar el tono o poner cejilla', 'dirige', 'Si te queda alta para cantar, la bajamos. Los acordes cambian solos.', ['Abre una canción y pulsa <b>Tono</b> en la barra de la derecha.', 'Usa <b>−</b> y <b>+</b> para bajar o subir medio tono.', 'Con la guitarra, elige el traste de la cejilla o pulsa <b>La más fácil</b>.'], '', cancion],
  ['posturas', 'Cambiar la forma de un acorde', 'normal', 'Un mismo acorde se puede poner de muchas maneras. Quédate con la que te vaya mejor.', ['Abre una canción y pulsa <b>Acordes</b> en la barra de la derecha.', 'Toca el acorde que quieras cambiar.', 'Elige una forma. Para tenerla siempre, pulsa <b>Usar en todas</b>.'], 'En <b>Ver como</b> puedes pasar a ukelele o piano.', cancion],
  ['letra', 'Ver solo la letra y traducirla', 'escucha', 'Para cantar no hacen falta los acordes. Y si no entiendes lo que cantas, te lo traduzco.', ['Abre una canción con letra y pulsa <b>Letra</b> en la barra de la derecha.', 'Elige los idiomas: español, inglés o portugués.', 'Pulsa <b>Traducir</b>. La traducción sale debajo de cada verso.'], 'La primera vez se descarga el traductor, así que mejor con wifi.', { b:'Ir a Canciones', f:() => biblio() }],
  ['pistas', 'Quitar la voz o un instrumento', 'contento', 'Esto es lo que más me gusta: quito la batería, el bajo o la voz, y ese hueco es tuyo.', ['Abre una canción que hayas añadido con audio.', 'Pulsa <b>Pistas</b> en la barra de la derecha.', 'Di qué vas a hacer tú: <b>Cantar</b>, <b>Tocar la batería</b>, <b>Tocar el bajo</b> o <b>Tocar guitarra o piano</b>.'], 'La primera vez tarda un par de minutos y descarga unos 40 MB.', cancion],
  ['encima', 'Tocar un instrumento encima', 'dirige', '¿No tienes el instrumento a mano? Toca en la pantalla: hay teclado, guitarra y batería.', ['Abre una canción y pulsa <b>Instrum.</b> en la barra de la derecha.', 'Elige el instrumento.', 'Pon la canción y toca encima. En el teclado, <b>Marcar el acorde</b> te enseña qué notas van.'], 'Para tocar sin canción, los tienes también en <b>Tocar</b>.', cancion],
  ['video', 'Ver un tutorial junto a la canción', 'normal', 'Guarda con cada canción el vídeo que te ayuda a aprenderla.', ['Abre una canción tuya y pulsa <b>Vídeo</b> en la barra de la derecha.', 'Pulsa <b>Buscar en YouTube</b> y copia el enlace del vídeo que te guste.', 'Vuelve, pulsa <b>Pegar</b> y después <b>Ver</b>.'], '', { b:'Ir a Canciones', f:() => biblio() }],
  ['listas', 'Hacer una lista para el ensayo', 'dirige', 'Pon tus canciones en orden y no pierdas tiempo buscando.', ['Cuando tengas canciones guardadas, pulsa <b>Nueva lista</b> en <b>Canciones</b> y ponle nombre.', 'Marca las canciones que quieras.', 'Arrastra las rayas de la izquierda para ordenarlas y pulsa <b>Tocar</b>.'], 'Si ya tienes una en Cifra Club, tráela desde <b>Añadir</b>, en <b>Lista de Cifra Club</b>.', { b:'Ir a Canciones', f:() => biblio() }]]],
['Oído', 'ear', [
  ['lecciones', 'Entrenar el oído', 'escucha', 'Tengo buen oído, pero lo entreno todos los días. Con cinco minutos te vale.', ['En <b>Oído</b>, pulsa <b>Empezar</b>.', 'Escucha y elige la respuesta. Puedes repetir el sonido las veces que quieras.', 'Con 8 aciertos de 10 superas la lección y se abre la siguiente.'], 'Lo que falles vuelve a salir en <b>Repasar fallos</b>.', { b:'Ir a Oído', f:() => ir('#oido') }],
  ['nivel', 'Empezar por tu nivel', 'normal', 'Si ya sabes algo de música, no te hago empezar desde cero.', ['En <b>Oído</b>, pulsa <b>Más</b> y luego <b>Prueba de nivel</b>.', 'Contesta lo que sepas, sin prisa.', 'Te abro las lecciones que te tocan.'], 'Si prefieres elegir tú qué practicar, en <b>Más</b> tienes también <b>Práctica libre</b>.', { b:'Hacer la prueba', f:() => ir('#oido', () => pulsa('#s-oido [data-a=level]')) }]]],
['Tocar', 'guitar', [
  ['ejercicios', 'Practicar piano o guitarra', 'dirige', 'Calienta conmigo. Cada día te preparo una rutina de diez minutos.', ['En <b>Tocar</b>, elige <b>Piano</b> o <b>Guitarra</b>.', 'Pulsa <b>Empezar</b> para hacer la rutina de hoy, o elige un ejercicio de la lista.', 'Sigue las notas en la pantalla mientras suena el metrónomo.'], '', { b:'Ir a Tocar', f:() => ir('#tocar') }],
  ['ritmos', 'Aprender ritmos de guitarra', 'contento', 'Rasgueo, punteo con los dedos, bossa nova y flamenco. Vamos paso a paso.', ['En <b>Tocar</b>, elige <b>Guitarra</b> y pulsa <b>Curso de ritmos</b>.', 'Escucha el ritmo y da palmas con él.', 'Tócalo con las cuerdas apagadas y después con acordes.'], 'Si me dejas usar el micrófono, te digo si vas adelantado o atrasado.', { b:'Abrir el curso', f:guitarra('[data-curso]') }],
  ['formas', 'Buscar cualquier acorde de guitarra', 'normal', '¿No sabes cómo se pone un acorde? Aquí están todas sus formas, con los dedos.', ['En <b>Tocar</b>, elige <b>Guitarra</b> y pulsa <b>Formas de acordes</b>.', 'Elige la nota y el tipo de acorde.', 'Toca un dibujo para oírlo.'], 'Con el <b>Sistema CAGED</b> aprendes a moverlos por todo el mástil.', { b:'Buscar un acorde', f:guitarra('[data-ma=dic]') }]]],
['Afinador', 'fork', [
  ['afinar', 'Afinar tu instrumento', 'escucha', 'Toca una cuerda y te digo si tienes que apretar o aflojar.', ['En <b>Afinador</b>, comprueba arriba que sale tu instrumento. Para cambiarlo, tócalo.', 'Pulsa <b>Afinar</b> y permite el micrófono.', 'Toca las cuerdas de una en una hasta que ponga <b>Afinada</b>.'], 'Si no quieres usar el micrófono, toca una nota de abajo y afina de oído.', { b:'Ir al Afinador', f:() => ir('#afinador') }]]],
['La aplicación', 'home', [
  ['instalar', 'Tener Batuta en la pantalla de inicio', 'contento', 'Así me tienes siempre a mano, y también funciono sin conexión.', ['Pulsa el botón de abajo.', 'Sigue los pasos que te enseño para tu navegador.'], '', { b:'Ver cómo se hace', f:() => Instalar.abre(), si:() => Instalar.vale() }],
  ['copia', 'Pasar tus canciones a otro dispositivo', 'normal', 'Tus canciones y tu progreso se guardan solo en este dispositivo. Para llevártelos, haz una copia.', ['Abre <b>Ajustes</b> y busca <b>Copia de seguridad</b>.', 'Pulsa <b>Descargar</b> o <b>Copiar</b>, y lleva la copia al otro dispositivo.', 'Allí, en el mismo sitio, elige el archivo. Si la has copiado, pégala y pulsa <b>Recuperar</b>.'], 'La copia no lleva el audio de las canciones.', { b:'Abrir Ajustes', f:() => { Nube.open(); $('aj-cp').closest('.card').scrollIntoView({ block:'start' }); } }]]]
];
const temas = () => G.flatMap(g => g[2].filter(t => !t[6].si || t[6].si()).map(t => ({ g:g[0], t })));

let box, foco = null, y = 0; // foco: de dónde se abrió; y: por dónde iba la lista
const dice = (pose, px, h) => `<div class="gq">${Quiro.svg(pose, px)}<div class="bocadillo">${h}</div></div>`;
function lista() {
  const v = new Set(temas().map(x => x.t)); box.innerHTML = `<div class="gc"><header class="cabs"><div><h1>Guía</h1></div><button class="icon" data-x aria-label="Cerrar la guía">${Ico('x')}</button></header>
  ${dice('dirige', 144, '<h2>Hola, soy Quiro</h2><p>Soy un murciélago y soy todo oídos. ¿Qué quieres hacer?</p>')}
  <div class="gs">${G.map(([n, i, T]) => { const L = T.filter(t => v.has(t)); return L.length ? `<section><h2>${Ico(i)}${n}</h2><div class="gl">${L.map(t => `<button data-g="${t[0]}"><span>${t[1]}</span>${Ico('next')}</button>`).join('')}</div></section>` : ''; }).join('')}</div></div>`;
  box.scrollTop = y;
}
function tema(id) {
  const T = temas(), i = T.findIndex(x => x.t[0] === id), { g, t:[, n, pose, intro, pasos, truco, b] } = T[i], s = T[i+1];
  box.innerHTML = `<div class="gc gt"><header class="cabs"><button class="icon" data-lista aria-label="Volver a la guía">${Ico('atras')}</button><div><p class="soft">${g}</p></div><button class="icon" data-x aria-label="Cerrar la guía">${Ico('x')}</button></header><h1 tabindex="-1">${n}</h1>
  ${dice(pose, 144, `<p>${intro}</p>`)}<ol>${pasos.map(p => `<li><p>${p}</p></li>`).join('')}</ol>${truco ? `<p class="truco">${truco}</p>` : ''}
  <div class="gp"><button class="go wide" data-ve="${id}">${typeof b.b === 'function' ? b.b() : b.b}</button>${s ? `<button class="plano" data-g="${s.t[0]}">Siguiente: ${s.t[1].toLowerCase().replace('batuta', 'Batuta')}</button>` : '<button class="plano" data-lista>Volver a la guía</button>'}</div></div>`;
  box.scrollTop = 0; box.querySelector('h1').focus({ preventScroll:true });
}
function abre() {
  if (!box) { box = document.createElement('div'); box.id = 'guia'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Guía de Batuta'); box.onclick = clic; document.body.append(box); }
  foco = document.activeElement; y = 0; box.hidden = false; document.body.style.overflow = 'hidden'; lista(); box.querySelector('[data-x]').focus({ preventScroll:true });
}
function cierra() { if (!box || box.hidden) return; box.hidden = true; document.body.style.overflow = ''; if (foco?.isConnected) foco.focus({ preventScroll:true }); }
function clic(e) {
  const d = e.target.closest('button')?.dataset; if (!d) return;
  if ('x' in d) cierra(); else if ('lista' in d) { lista(); box.querySelector('[data-x]').focus({ preventScroll:true }); }
  else if (d.g) { if (box.querySelector('.gs')) y = box.scrollTop; tema(d.g); }
  else if (d.ve) { const b = temas().find(x => x.t[0] === d.ve).t[6]; cierra(); b.f(); }
}
document.addEventListener('click', e => { if (e.target.closest('[data-guia]')) abre(); });
addEventListener('keydown', e => { if (!box || box.hidden) return; if (e.key === 'Escape') cierra(); else if (e.key === 'Tab') { const f = [...box.querySelectorAll('button')], a = document.activeElement, i = f.indexOf(a); if (e.shiftKey ? i <= 0 : i === f.length-1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); } } });
return { abre, cierra, temas };
})();
