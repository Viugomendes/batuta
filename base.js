// Avisos y movimiento reducido, comunes a toda la app
const suave = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const Aviso = (() => { let t; const $ = i => document.getElementById(i); return (txt, undo) => { clearTimeout(t); $('msg').textContent = txt; $('toast').hidden = !txt; if (txt) (document.querySelector('dialog[open]') || document.body).append($('toast')); $('undo').hidden = !undo; $('undo').onclick = () => { undo(); $('toast').hidden = true; }; if (txt) t = setTimeout(() => $('toast').hidden = true, undo ? 6000 : Math.max(3500, txt.length*70)); }; })();
// Paneles que suben desde abajo. Los avisos se mueven dentro, porque un panel abierto tapa todo lo demás
const Panel = (() => { const $ = i => document.getElementById(i), lista = () => document.querySelectorAll('dialog.panel');
  for (const d of lista()) { const x = document.createElement('button'); x.type = 'button'; x.className = 'icon px'; x.dataset.cierra = ''; x.setAttribute('aria-label', 'Cerrar'); d.prepend(x); let dentro = false;
    d.addEventListener('pointerdown', e => dentro = e.target !== d); d.addEventListener('click', e => { if (e.target.closest('[data-cierra]') || e.target === d && !dentro) d.close(); }); d.addEventListener('keydown', e => e.stopPropagation());
    d.addEventListener('close', () => { if (d.contains($('toast'))) document.body.append($('toast')); }); }
  addEventListener('DOMContentLoaded', () => { for (const x of document.querySelectorAll('.px')) x.innerHTML = Ico('x'); });
  const cierra = () => { for (const d of lista()) if (d.open) d.close(); }, abre = id => { cierra(); const d = $(id); d.showModal(); d.scrollTop = 0; };
  document.addEventListener('click', e => { const p = e.target.closest('[data-panel]')?.dataset.panel; if (p) abre(p); });
  return { abre, cierra, abierto:id => $(id).open }; })();
const ESCENA = `<svg class="bgs" viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 214C90 160 170 200 260 196S430 130 600 190V260H0Z" fill="var(--monte)"/><path d="M0 240C110 206 220 250 330 232S500 206 600 232V260H0Z" fill="var(--monte2)"/><g fill="var(--luna)"><circle cx="206" cy="20" r="3"/><circle cx="330" cy="18" r="3.500"/><circle cx="560" cy="34" r="3"/><circle cx="60" cy="26" r="2.500"/></g></svg>`;
// En iPhone, mantener pulsado saca la lupa y selecciona texto aunque el CSS lo prohíba; solo se evita anulando el toque.
// Eso anula también el clic: con pulsa, se manda al levantar el dedo si no se ha movido de la tecla.
const SinLupa = (el, donde, pulsa) => {
  el.addEventListener('touchstart', e => { if (e.cancelable && e.target.closest(donde)) e.preventDefault(); }, { passive:false });
  if (pulsa) el.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (e.target.closest(donde) && document.elementFromPoint(t.clientX, t.clientY) === e.target) e.target.dispatchEvent(new MouseEvent('click', { bubbles:true })); });
};
SinLupa(document.getElementById('keys'), '[data-k]', true);
