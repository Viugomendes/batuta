// Tutorial de YouTube junto a la canción: se guarda el enlace y se ve en una ventana flotante
const Tutorial = (() => {
const $ = i => document.getElementById(i), C = Canciones, esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt()+';');
function lee(txt) { // de un enlace de YouTube saca el vídeo y el segundo en el que empieza
  const m = String(txt || '').match(/(?:https?:\/\/)?(?:[\w-]+\.)*(?:youtube(?:-nocookie)?\.com|youtu\.be)\/[^\s"'<>]+/i); if (!m) return null; let u; try { u = new URL(/^https?:/i.test(m[0]) ? m[0] : 'https://'+m[0]); } catch { return null; }
  const h = u.hostname.toLowerCase(); if (!/(^|\.)(youtube(-nocookie)?\.com|youtu\.be)$/.test(h)) return null; const p = u.pathname.split('/').filter(Boolean), id = h.endsWith('youtu.be') ? p[0] : u.searchParams.get('v') || (/^(shorts|embed|live|v)$/.test(p[0]) ? p[1] : ''); if (!/^[\w-]{11}$/.test(id || '')) return null;
  const s = (u.searchParams.get('t') || u.searchParams.get('start') || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/), t = s ? (+s[1] || 0)*3600+(+s[2] || 0)*60+(+s[3] || 0) : 0; return t ? { id, t } : { id };
}
const QUE = [['guitarra','Guitarra'],['piano','Piano'],['batería','Batería'],['bajo','Bajo'],['ukelele','Ukelele'],['canto','Cantar']];
const busca = () => { const s = C.song(); return 'https://www.youtube.com/results?search_query='+encodeURIComponent([s.info?.artista, s.title, 'tutorial', Datos.get('tutorial', 'guitarra')].filter(Boolean).join(' ')); };
let cambia = false;
function pinta() {
  const s = C.song(), v = s.video && !cambia ? s.video : null, y = $('ybody'); $('ysum').textContent = s.video ? 'Guardado' : '';
  if (v) { y.innerHTML = `<div class="row"><button class="go" id="y-ver">${Ico('play')}Ver el tutorial</button><button id="y-otro">Cambiar</button><button id="y-no">Quitar</button></div>`; $('y-ver').onclick = () => ver(v); $('y-otro').onclick = () => { cambia = true; pinta(); }; $('y-no').onclick = () => { const x = s.video; delete s.video; C.save(); cierra(); pinta(); Aviso('Tutorial quitado.', () => { s.video = x; C.save(); pinta(); }); }; return; }
  y.innerHTML = `<p class="soft" style="margin-bottom:12px">Busca el tutorial en YouTube, copia su enlace y pégalo aquí. Se queda guardado con la canción.</p><div class="row"><label class="f"><span>Quiero aprender</span><select id="y-q">${QUE.map(([k, n]) => `<option value="${k}" ${k === Datos.get('tutorial', 'guitarra') ? 'selected' : ''}>${n}</option>`).join('')}</select></label><a class="bt2" id="y-b" target="_blank" rel="noopener" style="align-self:end">Buscar en YouTube</a></div><form id="y-f" class="row" style="margin-top:14px"><input type="text" id="y-u" inputmode="url" autocomplete="off" placeholder="Enlace del vídeo" aria-label="Enlace del vídeo de YouTube" style="flex:1 1 170px"><button type="button" id="y-p">Pegar</button><button class="go">Ver</button></form>${cambia ? '<button id="y-c" style="margin-top:10px">Dejar el que estaba</button>' : ''}`;
  const enlaza = () => { $('y-b').href = busca(); }; enlaza(); $('y-q').onchange = e => { Datos.set('tutorial', e.target.value); enlaza(); }; if (cambia) $('y-c').onclick = () => { cambia = false; pinta(); };
  const pon = t => { const v = lee(t); if (!v) return Aviso('Eso no es un enlace de un vídeo de YouTube. Ábrelo allí y usa Compartir > Copiar enlace.'); s.video = v; cambia = false; C.save(); pinta(); ver(v); };
  $('y-f').onsubmit = e => { e.preventDefault(); pon($('y-u').value); }; $('y-p').onclick = async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch { $('y-u').focus(); return Aviso('Pega el enlace en el recuadro con el teclado o manteniendo pulsado.'); } $('y-u').value = t; pon(t); };
}
/* ---------- Ventana ---------- */
const w = document.createElement('aside'); w.id = 'vid'; w.hidden = true; w.setAttribute('aria-label', 'Tutorial de YouTube'); document.body.append(w);
function ver(v) {
  // La página está aislada para separar pistas más deprisa y así no admite YouTube, salvo en marcos sin credenciales. Donde no existen, se recarga sin aislar.
  const libre = 'credentialless' in HTMLIFrameElement.prototype; if (self.crossOriginIsolated && !libre) { location.href = './?'+new URLSearchParams({ video:v.id, t:v.t || 0, cancion:C.song().id })+'#canciones'; return; }
  if (C.playing()) C.toggle(); const en = 'https://www.youtube.com/watch?v='+v.id+(v.t ? '&t='+v.t : '');
  w.innerHTML = `<div class="vh"><b class="fr">Tutorial</b><a href="${en}" target="_blank" rel="noopener">Abrir en YouTube</a><button class="icon" id="v-g" aria-label="Cambiar tamaño" aria-pressed="false">${Ico('up')}</button><button class="icon" id="v-x" aria-label="Cerrar el tutorial">${Ico('x')}</button></div>`;
  Panel.cierra(); const f = document.createElement('iframe'); f.title = 'Vídeo de YouTube: '+C.song().title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; if (libre) f.credentialless = true;
  f.src = `https://www.youtube-nocookie.com/embed/${v.id}?playsinline=1&rel=0&hl=es${v.t ? '&start='+v.t : ''}`; w.append(f); w.hidden = false; w.style.cssText = ''; w.classList.remove('grande'); document.body.classList.add('video'); $('v-x').onclick = cierra; $('v-g').onclick = e => { const g = w.classList.toggle('grande'); e.currentTarget.setAttribute('aria-pressed', g); cabe(); };
}
function cierra() { w.hidden = true; w.innerHTML = ''; document.body.classList.remove('video'); }
const cabe = () => { if (!w.style.left) return; const r = w.getBoundingClientRect(); w.style.left = Math.max(0, Math.min(innerWidth-r.width, r.left))+'px'; w.style.top = Math.max(0, Math.min(innerHeight-60, r.top))+'px'; };
let m = null; w.addEventListener('pointerdown', e => { if (!e.target.closest('.vh') || e.target.closest('a,button') || getComputedStyle(w).left === '0px' && !w.style.left) return; const r = w.getBoundingClientRect(); m = [e.clientX-r.left, e.clientY-r.top]; w.setPointerCapture(e.pointerId); }); // se arrastra por la barra
w.addEventListener('pointermove', e => { if (!m) return; w.style.right = 'auto'; w.style.left = e.clientX-m[0]+'px'; w.style.top = e.clientY-m[1]+'px'; cabe(); }); w.addEventListener('pointerup', () => m = null); w.addEventListener('pointercancel', () => m = null); addEventListener('resize', cabe);
let de = C.song().id; C.alAbrir.push(s => { if (s.id !== de) cierra(); de = s.id; cambia = false; pinta(); }); pinta();
(async () => { const p = new URLSearchParams(location.search), id = p.get('video'); if (!id) return; history.replaceState(null, '', location.pathname+location.hash); const v = lee(`https://youtu.be/${id}?t=${p.get('t') || 0}`); if (!v) return; if (p.get('cancion') === 'demo') $('ejemplo').click(); else await C.abre(p.get('cancion')); ver(v); })();
return { lee, ver, cierra };
})();
