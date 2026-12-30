// Navegación entre apartados e instalación
{
const S = ['oido','canciones','tocar','afinador'];
const show = () => { Aviso(''); Nube.close(); Guia.cierra(); const h = location.hash.slice(1), s = S.includes(h) ? h : Datos.get('ultimo', 'oido'); Datos.set('ultimo', s);
  for (const x of S) { document.getElementById('s-'+x).hidden = x !== s; const a = document.querySelector(`#nav a[href="#${x}"]`); x === s ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }
  Lector.close(); if (s === 'oido' || s === 'afinador') { Instrumentos.cierra(); Tutorial.cierra(); } if (s !== 'canciones') Canciones.stop(); s === 'tocar' ? Tocar.show() : Tocar.hide(); if (s !== 'afinador') Afinador.stop(); else Afinador.draw(); Sonido.stop(); s === 'oido' ? Oido.show() : Oido.hide(); scrollTo(0, 0); if (s === 'canciones') Canciones.vuelve(); };
addEventListener('hashchange', show); show();
}
// Sin conexión: solo fuera de claude.ai, que no lo permite
if ('serviceWorker' in navigator && !/claude/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
