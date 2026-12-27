// Panel Pistas: separa la canción abierta y deja silenciar o bajar cada parte
const Pistas = (() => {
const $ = i => document.getElementById(i), C = Canciones, NOM = ['Voz','Batería','Bajo','Resto'], DENTRO = /claude/.test(location.hostname);
let w = null, id = null, vol = [1,1,1,1], mute = [0,0,0,0], st = 'no', turn = 0, tm;
const kill = () => { w?.terminate(); w = null; };
const has = i => Datos.get('pistas', []).includes(i);
function abrir() { const s = C.song(); if (s.id === id) return; if (st === 'va') Aviso('He dejado a medias la separación de la canción anterior.'); kill(); id = s.id; vol = [1,1,1,1]; mute = [0,0,0,0]; st = 'no'; $('pistas').hidden = !!s.lines; paint(); }
function resumen() { const q = NOM.filter((_, i) => mute[i]); $('psum').textContent = st === 'si' && q.length ? 'Sin '+q.join(', ').toLowerCase() : ''; }
function paint() {
  const p = $('pbody'); if (!p) return; resumen();
  if (DENTRO) return p.innerHTML = '<p class="soft">Separar en pistas solo funciona en la versión publicada de Batuta: aquí dentro no cabe el modelo.</p>';
  if (st === 'va') return p.innerHTML = '<p class="fr" role="status" style="font-size:20px">Separando…</p><div class="bx" style="height:14px;border-radius:9px;background:var(--off);overflow:hidden;margin:10px 0"><i id="pb" style="display:block;height:100%;width:0;background:var(--lila)"></i></div><p class="soft">No cierres la app. Puedes seguir tocando la canción mientras tanto.</p><button id="px" style="margin-top:10px">Cancelar</button>', $('px').onclick = () => { kill(); st = 'no'; paint(); };
  if (st === 'si') { p.innerHTML = NOM.map((n, i) => `<div class="pi"><button data-m="${i}" aria-pressed="${!mute[i]}">${n}<small>${mute[i] ? 'Silenciada' : 'Suena'}</small></button><input type="range" data-v="${i}" min="0" max="1" step=".05" value="${vol[i]}" ${mute[i] ? 'disabled' : ''} aria-label="Volumen de ${n}"></div>`).join('')+'<p class="soft">Puede quedar algún resto de una pista en otra.</p>'; return; }
  p.innerHTML = `<p class="soft" style="margin-bottom:12px">Separa la voz, la batería, el bajo y el resto para silenciar lo que quieras y tocar encima. Se hace en tu dispositivo.${has(id) ? '' : ' La primera vez descarga unos 40 MB.'}</p><button class="go" id="pg">${has(id) ? 'Abrir las pistas' : 'Separar en pistas'}</button>`; $('pg').onclick = empieza;
}
function worker() {
  kill(); const mio = w = new Worker('sep/motor.js'), de = id;
  w.onmessage = async ({ data:m }) => { if (w !== mio) return;
    if (m.p && $('pb')) $('pb').style.width = m.p*100+'%';
    if (m.err) { console.warn(m.err); kill(); st = 'no'; paint(); Aviso('No se ha podido separar. Puede que falte memoria o conexión: prueba en el ordenador o con una canción más corta.'); }
    if (m.listo) { st = 'si'; paint(); if (m.blob) { Aviso('Pistas separadas.'); try { await C.idb('readwrite', t => t.put(m.blob, 'pistas.'+de)); const l = [de, ...Datos.get('pistas', []).filter(x => x !== de)]; for (const x of l.splice(3)) C.idb('readwrite', t => t.delete('pistas.'+x)).catch(() => {}); Datos.set('pistas', l); } catch { Aviso('Pistas separadas. No hay sitio para guardarlas: habrá que repetirlo la próxima vez.'); } } }
    if (m.wav && m.n === turn && id === de) C.pon(m.wav); };
  w.onerror = e => { e.preventDefault(); if (w !== mio) return; kill(); st = 'no'; paint(); Aviso('Este navegador no ha podido cargar el separador.'); };
}
async function empieza() {
  const de = id; if (has(id)) { let b = null; try { b = await C.idb('readonly', t => t.get('pistas.'+de)); } catch {} if (id !== de) return; if (b) { worker(); return w.postMessage({ blob:b }); } Datos.set('pistas', Datos.get('pistas', []).filter(x => x !== id)); }
  const a = C.original(); if (!a) return Aviso('Vuelve a elegir el archivo de audio de esta canción para poder separarla.');
  if (C.song().dur > 600) return Aviso('Para separar pistas, el máximo son 10 minutos.');
  st = 'va'; paint(); try { const buf = await new (window.OfflineAudioContext || webkitOfflineAudioContext)(2, 1, 44100).decodeAudioData(await a.arrayBuffer()); if (id !== de || st !== 'va') return;
    const L = buf.getChannelData(0).slice(), R = buf.numberOfChannels > 1 ? buf.getChannelData(1).slice() : L.slice(); worker(); w.postMessage({ L, R }, [L.buffer, R.buffer]); } catch (e) { console.warn(e); st = 'no'; paint(); Aviso('No se ha podido leer el audio.'); }
}
const aplica = () => { clearTimeout(tm); tm = setTimeout(() => { const v = vol.map((x, i) => mute[i] ? 0 : x); if (v.every(x => x === 1)) { turn++; return C.pon(null); } w?.postMessage({ v, n:++turn }); }, 60); };
$('pistas').addEventListener('click', e => { const i = e.target.closest('[data-m]')?.dataset.m; if (i != null) { mute[i] ^= 1; paint(); $('pistas').querySelector(`[data-m="${i}"]`).focus(); aplica(); } });
$('pistas').addEventListener('change', e => { const i = e.target.dataset.v; if (i != null) { vol[i] = +e.target.value; aplica(); } });
C.alAbrir.push(abrir); abrir();
return { olvida(x) { Datos.set('pistas', Datos.get('pistas', []).filter(y => y !== x)); C.idb('readwrite', t => t.delete('pistas.'+x)).catch(() => {}); } };
})();
