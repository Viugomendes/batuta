// Aviso para guardar Batuta como aplicación: sale solo la primera vez y se puede volver a abrir desde Ajustes.
const Instalar = (() => {
// Qué pasos enseñar en cada navegador. Función pura, se prueba aparte.
function caso(ua, toques = 0) {
  const ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && toques > 1, android = /Android/.test(ua);
  if (/Electron\//.test(ua)) return 'app'; // el programa de escritorio
  if (/Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Snapchat|Twitter|LinkedInApp|GSA\/|; wv\)/.test(ua) || ios && !/Safari\//.test(ua)) return ios ? 'dentro-ios' : 'dentro';
  if (ios) return /CriOS|EdgiOS|FxiOS|OPT\/|OPiOS/.test(ua) ? 'ios-otro' : /iPhone|iPod/.test(ua) ? 'iphone' : 'ipad';
  if (android) return /SamsungBrowser/.test(ua) ? 'samsung' : 'android';
  if (/Firefox\//.test(ua)) return /Windows/.test(ua) ? 'firefox' : 'no';
  if (/Chrome\//.test(ua)) return 'ordenador';
  return /Macintosh.*Safari\//.test(ua) ? 'mac' : 'no';
}
const svg = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = { comp:svg('<path d="M12 15V3.500M8 7l4-3.800L16 7M8 10.500H5.500V20.500h13V10.500H16"/>'), mas:svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'), ok:Ico('ok'), v:svg('<path d="M12 5.500v.01M12 12v.01M12 18.500v.01" stroke-width="4"/>'), h:svg('<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="4"/>'), raya:svg('<path d="M4 7h16M4 12h16M4 17h16"/>'), pc:svg('<path d="M12 4H4v12.500h16V13M9 20.500h6M16.500 3v7M13.500 7.500l3 3 3-3"/>'), menu:svg('<path d="M4 5h16v14H4zM4 9.500h16"/>'), nav:svg('<circle cx="12" cy="12" r="8.500"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>') };
const INICIO = 'Elige <b>Añadir a pantalla de inicio</b>', FIN = [I.ok, 'Pulsa <b>Añadir</b>'];
const PASOS = {
  iphone:[[I.comp, 'Pulsa <b>Compartir</b>. Si no lo ves, está dentro del botón <b>···</b>, junto a la dirección'], [I.mas, INICIO+'. Puede que tengas que bajar en la lista'], FIN],
  ipad:[[I.comp, 'Pulsa <b>Compartir</b>, arriba a la derecha'], [I.mas, INICIO], FIN],
  'ios-otro':[[I.comp, 'Pulsa <b>Compartir</b>, junto a la dirección o en el menú del navegador'], [I.mas, INICIO], FIN],
  android:[[I.v, 'Abre el <b>menú ⋮</b> del navegador'], [I.mas, INICIO+' o <b>Instalar aplicación</b>'], [I.ok, 'Confirma con <b>Instalar</b> o <b>Añadir</b>']],
  samsung:[[I.raya, 'Abre el <b>menú</b> del navegador, abajo a la derecha'], [I.mas, 'Elige <b>Añadir página a</b> y después <b>Pantalla de inicio</b>'], FIN],
  ordenador:[[I.pc, 'Pulsa el <b>icono de instalar</b>, a la derecha en la barra de direcciones'], [I.ok, 'Confirma con <b>Instalar</b>']],
  firefox:[[I.pc, 'Pulsa el botón de <b>aplicaciones web</b>, a la derecha en la barra de direcciones'], [I.ok, 'Acepta que se ancle a la barra de tareas']],
  mac:[[I.menu, 'Abre el menú <b>Archivo</b>, arriba en la pantalla'], [I.mas, 'Elige <b>Añadir al Dock</b>'], FIN],
  'dentro-ios':[[I.h, 'Estás dentro de otra aplicación. Abre su <b>menú ···</b> y elige <b>Abrir en el navegador</b>'], [I.nav, 'Si no aparece, copia el enlace y pégalo en <b>Safari</b>']],
  dentro:[[I.v, 'Estás dentro de otra aplicación. Abre su <b>menú</b> y elige <b>Abrir en el navegador</b>'], [I.nav, 'Si no aparece, copia el enlace y pégalo en <b>Chrome</b>']],
  no:[[I.nav, 'Este navegador no permite instalar webs. Abre Batuta en <b>Chrome</b> o <b>Edge</b> y te digo cómo']]
};
const instalada = () => matchMedia('(display-mode:standalone),(display-mode:minimal-ui),(display-mode:window-controls-overlay)').matches || navigator.standalone === true;
const C = caso(navigator.userAgent, navigator.maxTouchPoints), movil = !['ordenador','firefox','mac','no'].includes(C), vale = () => C !== 'app' && !instalada() && !/claude/.test(location.hostname);
let box, oferta = null; // oferta: el permiso de Chrome y Edge para instalar con un botón

function pinta() {
  const dentro = C.startsWith('dentro'), datos = /^(iphone|ipad|ios-otro)$/.test(C) && (Oido.log().length || Datos.get('songs', []).length);
  box.innerHTML = `<button class="icon" data-x aria-label="Cerrar">${Ico('x')}</button><img src="iconos/icono-192.png" alt="" width="88" height="88"><h2 id="in-t">Guarda Batuta como aplicación</h2><p class="soft">${movil ? 'Tendrás su icono en la pantalla de inicio' : 'Tendrás su icono en tu ordenador'} y se abrirá en su propia ventana. Es gratis y no pasa por ninguna tienda.</p>
  ${oferta ? '' : `<ol>${PASOS[C].map(([i, t]) => `<li><span>${i}</span><p>${t}.</p></li>`).join('')}</ol>`}${datos ? '<p class="soft">En el iPhone y el iPad, la aplicación empieza de cero. Para llevarte tu progreso y tus canciones, usa antes la copia de seguridad de Ajustes.</p>' : ''}
  <div class="bs">${oferta ? '<button class="go" data-si>Instalar</button><button data-x>Ahora no</button>' : dentro ? '<button class="go" data-cp>Copiar enlace</button><button data-x>Ahora no</button>' : '<button class="go" data-x>Entendido</button>'}</div><p class="soft pq">Puedes volver a ver esto en Ajustes.</p>`;
}
async function clic(e) {
  const b = e.target.closest('button'); if (!b) { if (e.target === box) box.close(); return; } // fuera de la tarjeta
  if ('x' in b.dataset) return box.close();
  if ('cp' in b.dataset) { const u = location.origin+location.pathname; try { await navigator.clipboard.writeText(u); b.textContent = 'Enlace copiado'; } catch { b.outerHTML = `<p><b style="user-select:all;-webkit-user-select:all;overflow-wrap:anywhere">${u}</b></p>`; } return; }
  const o = oferta; oferta = null; box.close(); if (o) { o.prompt(); await o.userChoice.catch(() => {}); } // cada permiso sirve una sola vez
}
function abre() {
  if (!box) { box = document.createElement('dialog'); box.id = 'instalar'; box.setAttribute('aria-labelledby', 'in-t'); box.onclick = clic; box.onkeydown = e => e.stopPropagation(); document.body.append(box); }
  pinta(); if (!box.open) box.showModal(); box.scrollTop = 0; box.querySelector('.go').focus({ preventScroll:true });
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); oferta = e; if (box?.open) { pinta(); box.querySelector('.go').focus({ preventScroll:true }); } });
addEventListener('appinstalled', () => { oferta = null; if (box?.open) box.close(); Aviso('Listo. Ya tienes Batuta entre tus aplicaciones.'); });

// La primera vez, un momento después de que se vea la portada. No interrumpe un ejercicio ni algo recién compartido.
if (instalada()) Datos.set('instalar', 1);
else if (vale() && C !== 'no' && !Datos.get('instalar', 0) && location.hash !== '#compartido' && !/[?&]video=/.test(location.search)) setTimeout(() => {
  if (document.body.classList.contains('ses') || document.querySelector('#ajustes:not([hidden]),#lector:not([hidden])')) return; // ya está en otra cosa: saldrá la próxima vez
  if (Datos.set('instalar', 1)) abre();
}, 1200);
return { abre, vale, caso };
})();
