// Panel Pistas: separa la canción abierta y deja silenciar o bajar cada parte
const Pistas = (() => {
const $ = i => document.getElementById(i), C = Canciones, NOM = ['Voz','Batería','Bajo','Resto'], QUITA = ['Cantar','Tocar la batería','Tocar el bajo','Tocar guitarra o piano'], DENTRO = /claude/.test(location.hostname);
let w = null, id = null, vol = [1,1,1,1], mute = [0,0,0,0], st = 'no', quiere = null, turn = 0, tm;
const kill = () => { w?.terminate(); w = null; };
const has = i => Datos.get('pistas', []).includes(i);
function abrir() { const s = C.song(); if (s.id === id) return; if (st === 'va') Aviso('He dejado a medias la separación de la canción anterior.'); kill(); id = s.id; vol = [1,1,1,1]; mute = [0,0,0,0]; st = 'no'; quiere = null; $('pistas').hidden = !!s.lines; paint(); }
function resumen() { const q = NOM.filter((_, i) => mute[i]); $('psum').textContent = st === 'si' && q.length ? 'Sin '+q.join(', ').toLowerCase() : ''; }
function paint() {
  const p = $('pbody'); if (!p) return; resumen();
  if (DENTRO) return p.innerHTML = '<p class="soft">Separar en pistas solo funciona en la versión publicada de Batuta: aquí dentro no cabe el modelo.</p>';
  if (st === 'va') return p.innerHTML = '<p class="fr" role="status" style="font-size:20px">Separando…</p><div class="bx" style="height:14px;border-radius:9px;background:var(--off);overflow:hidden;margin:10px 0"><i id="pb" style="display:block;height:100%;width:0;background:var(--lila)"></i></div><p class="soft">No cierres la app. Puedes seguir tocando la canción mientras tanto.</p><button id="px" style="margin-top:10px">Cancelar</button>', $('px').onclick = () => { kill(); st = 'no'; paint(); };
  const una = st === 'si' && vol.every(v => v === 1) && mute.filter(Boolean).length === 1 ? mute.indexOf(1) : -1, chips = `<div class="chips qt">${QUITA.map((n, i) => `<button data-q="${i}" aria-pressed="${una === i}">${n}</button>`).join('')}</div>`;
  if (st === 'si') { p.innerHTML = `<p class="soft">¿Qué vas a hacer tú? Lo quito de la canción.</p>${chips}${una >= 0 || mute.some(Boolean) ? `<div class="row" style="margin-bottom:16px">${una === 0 ? `<button id="p-l">${Ico('text')}Ver la letra</button>` : ''}${una === 1 ? `<button data-instr="bateria">${Instrumentos.ico('bateria')}Batería virtual</button>` : ''}${una === 3 ? `<button data-instr="guitarra">${Instrumentos.ico('guitarra')}Guitarra virtual</button><button data-instr="piano">${Instrumentos.ico('piano')}Teclado virtual</button>` : ''}<button id="p-t">Volver a la canción entera</button></div>` : ''}<p class="soft" style="margin-bottom:10px">O ajusta cada pista:</p>`+NOM.map((n, i) => `<div class="pi"><button data-m="${i}" aria-pressed="${!mute[i]}">${n}<small>${mute[i] ? 'Silenciada' : 'Suena'}</small></button><input type="range" data-v="${i}" min="0" max="1" step=".05" value="${vol[i]}" ${mute[i] ? 'disabled' : ''} aria-label="Volumen de ${n}"></div>`).join('')+'<p class="soft">La guitarra y los teclados van juntos en «Resto». Puede quedar algo de una pista en otra.</p>'; if ($('p-l')) $('p-l').onclick = () => { Panel.cierra(); Lector.letra(); }; if ($('p-t')) $('p-t').onclick = () => { vol = [1,1,1,1]; mute = [0,0,0,0]; paint(); aplica(); }; return; }
  p.innerHTML = `<p class="soft">¿Qué vas a hacer tú? Lo quito de la canción para que toques o cantes encima.</p>${chips}<p class="soft">La primera vez separo la canción en tu dispositivo: puede tardar un par de minutos.${has(id) || Datos.get('pistas', []).length ? '' : ' También descarga unos 40 MB.'}</p>`;
}
function worker() {
  kill(); const mio = w = new Worker('sep/motor.js'), de = id;
  w.onmessage = async ({ data:m }) => { if (w !== mio) return;
    if (m.p && $('pb')) $('pb').style.width = m.p*100+'%';
    if (m.err) { console.warn(m.err); kill(); st = 'no'; paint(); Aviso('No se ha podido separar. Puede que falte memoria o conexión: prueba en el ordenador o con una canción más corta.'); }
    if (m.listo) { st = 'si'; const q = quiere; quiere = null; if (q != null) solo(q); else paint(); if (m.blob) { if (q == null) Aviso('Pistas separadas.'); try { await C.idb('readwrite', t => t.put(m.blob, 'pistas.'+de)); const l = [de, ...Datos.get('pistas', []).filter(x => x !== de)]; for (const x of l.splice(3)) C.idb('readwrite', t => t.delete('pistas.'+x)).catch(() => {}); Datos.set('pistas', l); } catch { Aviso('Pistas separadas. No hay sitio para guardarlas: habrá que repetirlo la próxima vez.'); } } }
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
const solo = i => { vol = [1,1,1,1]; mute = NOM.map((_, j) => +(i === j)); paint(); aplica(); Aviso(['Sin la voz: te toca cantar.','Sin la batería: te toca a ti.','Sin el bajo: te toca a ti.','Sin guitarra ni teclados: te toca a ti.'][i]); };
const aplica = () => { clearTimeout(tm); tm = setTimeout(() => { const v = vol.map((x, i) => mute[i] ? 0 : x); if (v.every(x => x === 1)) { turn++; return C.pon(null); } w?.postMessage({ v, n:++turn }); }, 60); };
$('pistas').addEventListener('click', e => { const k = e.target.closest('[data-q]')?.dataset.q; if (k != null) { if (st === 'si') solo(+k); else { quiere = +k; empieza(); } return; } const i = e.target.closest('[data-m]')?.dataset.m; if (i != null) { mute[i] ^= 1; paint(); $('pistas').querySelector(`[data-m="${i}"]`).focus(); aplica(); } });
$('pistas').addEventListener('change', e => { const i = e.target.dataset.v; if (i != null) { vol[i] = +e.target.value; aplica(); } });
C.alAbrir.push(abrir); abrir();
return { olvida(x) { Datos.set('pistas', Datos.get('pistas', []).filter(y => y !== x)); C.idb('readwrite', t => t.delete('pistas.'+x)).catch(() => {}); } };
})();
