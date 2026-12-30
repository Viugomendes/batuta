// Sonido compartido: piano y guitarra (grabaciones, o generados mientras cargan), micrófono y avisos
const Sonido = (() => {
  let ac, out, live = [];
  const cache = new Map();
  const mode = t => { try { navigator.audioSession.type = t; } catch {} };
  function crea() { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.connect(ac.destination); mesa = null; }
  function ctx() {
    if (!ac) { mode('playback'); crea(); muestras(); }
    if (ac.state !== 'running') ac.resume().catch(() => {}); vigila(); return ac;
  }
  // Al volver de segundo plano, tras una llamada o al soltar el micro, el sistema puede dejar el audio mudo aunque diga que funciona (WebKit 263627, 276687 y 291892).
  // Solo lo cura un contexto nuevo, y iOS solo lo deja sonar si nace de un toque: se marca como viejo y se cambia en el siguiente.
  let viejo = false, reloj = 0, micros = 0, cargas = 0;
  const ocupado = () => micros || cargas || document.documentElement.classList.contains('musica'); // un ejercicio en marcha o el micro dependen de este reloj
  function vigila() { if (reloj) return; const a = ac, t = a.currentTime; reloj = setTimeout(() => { reloj = 0; if (a === ac && !document.hidden && (a.state !== 'running' || a.currentTime === t)) viejo = true; }, 1500); }
  function renueva() { if (!viejo || !ac || ocupado()) return; const a = ac; stop(); voces = []; clearTimeout(reloj); reloj = 0; viejo = false; crea(); a.close().catch(() => {}); ctx(); }
  for (const t of ['touchend', 'click', 'keydown']) addEventListener(t, renueva, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) viejo = true; else if (ocupado() && navigator.audioSession) { const a = ac; a.suspend().then(() => a.resume()).catch(() => {}); } }); // en Safari, lo que no se puede cambiar al menos se reinicia
  // Grabaciones: nota MIDI -> desafinación medida en centésimas, que se corrige al usarla (créditos en sonidos/CREDITOS.txt)
  const CENT = {"piano":{"36":-1,"39":1,"42":-1,"45":0,"48":-3,"51":-1,"54":-1,"57":2,"60":1,"63":5,"66":-1,"69":4,"72":7,"75":3,"78":4,"81":7,"84":9,"87":10,"90":13,"93":14,"96":23},"guitarra":{"40":-2,"43":-4,"46":-2,"49":-2,"52":-2,"55":-3,"58":-1,"61":-2,"64":3,"67":1,"70":4,"73":-1}}, REAL = { piano:new Map(), guitarra:new Map() };
  async function muestras() { cargas++; for (const k of ['piano','guitarra']) { try { await Promise.all(Object.keys(CENT[k]).map(async m => { const r = await fetch(`sonidos/${k[0]}${m}.mp3`); if (!r.ok) throw new Error(m); const b = await ac.decodeAudioData(await r.arrayBuffer()), d = b.getChannelData(0); let p = 0; for (const v of d) p = Math.max(p, Math.abs(v)); let i = 0; while (i < d.length && Math.abs(d[i]) < p*.02) i++; REAL[k].set(+m, { d, i:Math.max(0, i-Math.round(b.sampleRate*.002)), p, r:b.sampleRate }); })); for (const x of [...cache.keys()]) if (x.startsWith(k)) cache.delete(x); } catch { REAL[k].clear(); } } cargas--; }
  function grabada(m, inst) { const M = REAL[inst]; if (!M || M.size !== Object.keys(CENT[inst]).length) return null; let c = null; for (const x of M.keys()) if (c === null || Math.abs(x-m) < Math.abs(c-m)) c = x; if (Math.abs(c-m) > 5) return null;
    const { d, i, p, r } = M.get(c), sr = ac.sampleRate, v = 2**((m-c-CENT[inst][c]/100)/12)*r/sr, n = Math.min(Math.floor((d.length-i-2)/v), Math.floor(sr*3.4)), b = ac.createBuffer(1, n, sr), o = b.getChannelData(0); for (let j = 0; j < n; j++) { const q = i+j*v, k = q|0; o[j] = (d[k]+(d[k+1]-d[k])*(q-k))*.5/p*Math.min(1, j/(sr*.002), (n-j)/(sr*.15)); } return b; }
  // Suma de armónicos: afinación exacta, sin muestras grabadas
  function note(m, inst, pura) {
    const k = inst+m+(pura ? 'x' : ''); if (cache.has(k)) return cache.get(k); if (!pura) { ctx(); const g = grabada(m, inst); if (g) { if (cache.size > 160) cache.delete(cache.keys().next().value); cache.set(k, g); return g; } }
    const a = ctx(), sr = a.sampleRate, f = 440*2**((m-69)/12), g = inst === 'guitarra', n = Math.floor(sr*(g ? 3.4 : 3)), b = a.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (let h = 1; h <= 14; h++) {
      const fh = f*h*(g ? 1 : Math.sqrt(1+.0003*h*h)); if (fh > sr*.42) break;
      const w = 2*Math.PI*fh/sr, c = 2*Math.cos(w), amp = g ? Math.abs(Math.sin(Math.PI*h/4.7))/h*1.3 : h**-1.35*(h === 1 ? .9 : 1), dec = Math.exp(-((g ? .75 : .55)+(g ? .4 : .3)*h)*Math.sqrt(f/200)/sr);
      let y1 = 0, y2 = -Math.sin(w), e = amp; for (let i = 0; i < n; i++) { const y = c*y1-y2; y2 = y1; y1 = y; d[i] += y1*e; e *= dec; }
    }
    const at = sr*(g ? .002 : .005); let p = 0; for (let i = 0; i < n; i++) { d[i] *= Math.min(1, i/at, (n-i)/(sr*.1)); p = Math.max(p, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] *= .5/p;
    if (cache.size > 160) cache.delete(cache.keys().next().value); cache.set(k, b); return b;
  }
  let fin; const suena = on => document.documentElement.classList.toggle('suena', on);
  function stop() { clearTimeout(fin); suena(false); for (const [s, g] of live) try { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, ac.currentTime, .015); s.stop(ac.currentTime+.1); } catch {} live = []; }
  // ev: [[segundo, [notas MIDI], duración, volumen], ...]
  function play(ev, inst = 'piano', keep) {
    const a = ctx(); if (!keep) stop(); for (const e of ev) for (const m of e[1]) note(m, inst); const t0 = a.currentTime+.06; let end = 0;
    for (const [t, ms, dur, v = 1] of ev) { ms.forEach((m, i) => { const s = a.createBufferSource(), g = a.createGain(), at = t0+t+(inst === 'guitarra' ? i*.018 : 0), vol = v*.62/Math.sqrt(ms.length); s.buffer = note(m, inst); g.gain.setValueAtTime(vol, at); g.gain.setTargetAtTime(0, at+dur, .07); s.connect(g).connect(out); s.start(at); s.stop(at+dur+.5); live.push([s, g]); }); end = Math.max(end, t+dur); }
    clearTimeout(fin); suena(true); fin = setTimeout(() => suena(false), end*1000+60); return end;
  }
  // Nota suelta en un instante exacto, para el secuenciador de ejercicios
  function at(m, inst, when, dur, vol) { const a = ctx(), s = a.createBufferSource(), g = a.createGain(); s.buffer = note(m, inst); g.gain.setValueAtTime(vol, when); g.gain.setTargetAtTime(0, when+dur, .05); s.connect(g).connect(out); s.start(when); s.stop(when+dur+.4); live.push([s, g]); if (live.length > 90) live = live.slice(-60); }
  function click(when, strong) { const a = ctx(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = strong ? 1650 : 1100; g.gain.setValueAtTime(strong ? .35 : .2, when); g.gain.exponentialRampToValueAtTime(.001, when+.045); o.connect(g).connect(out); o.start(when); o.stop(when+.06); live.push([o, g]); }
  // Acierto: dos campanitas que suben. Fallo: dos golpes graves y suaves que bajan
  function aviso(ok) {
    const a = ctx(), t0 = a.currentTime+.02;
    for (const [t, f, tipo, vol, dur] of ok ? [[0, 1047, 'sine', .22, .22], [.1, 1568, 'sine', .24, .42], [.1, 3136, 'sine', .05, .25]] : [[0, 208, 'triangle', .34, .17], [.15, 156, 'triangle', .36, .3]]) {
      const o = a.createOscillator(), g = a.createGain(), at = t0+t; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at+.008); g.gain.exponentialRampToValueAtTime(.0001, at+dur); o.connect(g).connect(out); o.start(at); o.stop(at+dur+.03); live.push([o, g]);
    }
  }
  function string(m, vol = .5) { const a = ctx(), s = a.createBufferSource(), g = a.createGain(); s.buffer = note(m, 'guitarra', true); g.gain.value = vol; s.connect(g).connect(out); live.push([s, g]); return s; }
  // Instrumentos en directo: grabaciones enteras que suenan al instante, con su propio volumen
  const VIVO = {}, PIEZAS = ['bombo','caja','aro','charles','abierto','tomagudo','tomgrave','crash','ride'], cual = k => k === 'bateria' ? PIEZAS.flatMap(p => [p+1, p+2]) : Object.keys(CENT[k]); let mesa, volumen = .8, voces = [], par = 0;
  function vivo(k) { ctx(); if (VIVO[k]) return VIVO[k].p; cargas++; VIVO[k] = { m:new Map(), p:Promise.all(cual(k).map(async m => { const r = await fetch(k === 'bateria' ? `sonidos/bateria/${m}.mp3` : `sonidos/largo/${k[0]}${m}.mp3`); if (!r.ok) throw new Error(m); const b = await ac.decodeAudioData(await r.arrayBuffer()), d = b.getChannelData(0); let p = 0, i = 0; for (const v of d) p = Math.max(p, Math.abs(v)); while (i < d.length && Math.abs(d[i]) < p*.02) i++; VIVO[k].m.set(m, { b, i:Math.max(0, i/b.sampleRate-.002), g:k === 'bateria' ? 1 : .5/p }); })).catch(e => { delete VIVO[k]; throw e; }).finally(() => cargas--) }; return VIVO[k].p; }
  function golpe(k, n, v = 1) { // n: nota MIDI, o pieza de la batería
    const a = ctx(), M = VIVO[k].m; let x, vel = 1; if (k === 'bateria') x = M.get(n+(1+(par ^= 1))); else { const c = cual(k).reduce((p, q) => Math.abs(q-n) < Math.abs(p-n) ? q : p); x = M.get(c); vel = 2**((n-c-CENT[k][c]/100)/12); }
    if (!mesa) { mesa = a.createGain(); mesa.gain.value = volumen; mesa.connect(out); } const s = a.createBufferSource(), g = a.createGain(), dur = (x.b.duration-x.i)/vel; s.buffer = x.b; s.playbackRate.value = vel; g.gain.value = v*x.g; if (k !== 'bateria') { g.gain.setValueAtTime(v*x.g, a.currentTime+dur*.7); g.gain.linearRampToValueAtTime(0, a.currentTime+dur); }
    s.connect(g).connect(mesa); s.start(0, x.i); const z = { para(t = .1) { try { const T = a.currentTime; g.gain.cancelScheduledValues(T); g.gain.setTargetAtTime(0, T, t); s.stop(T+t*6); } catch {} } }; voces.push(z); if (voces.length > 40) voces.shift().para(.03); s.onended = () => { const i = voces.indexOf(z); if (i >= 0) voces.splice(i, 1); }; return z; }
  const volVivo = v => { volumen = v; if (mesa) mesa.gain.setTargetAtTime(v, ac.currentTime, .02); };
  const musica = on => document.documentElement.classList.toggle('musica', on); // Quiro se queda quieto mientras escuchas
  async function mic() { const a = ctx(); let abierto = true; const suelta = () => { if (abierto) { abierto = false; micros--; viejo = true; } }; micros++; mode('play-and-record'); try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation:false, noiseSuppression:false, autoGainControl:false } }); musica(true); return { ac:a, st, close() { musica(false); st.getTracks().forEach(t => t.stop()); mode('playback'); suelta(); } }; } catch (e) { mode('playback'); suelta(); throw e; } }
  const micError = e => e?.name === 'NotFoundError' ? 'No encuentro ningún micrófono.' : /claude/.test(location.hostname) ? 'El micrófono no está disponible aquí. En la app de Claude para móvil no funciona: abre esta página en Safari o Chrome y da permiso.' : 'No tengo permiso para usar el micrófono. Actívalo en los ajustes del navegador para esta página.';
  return { vivo, golpe, volVivo, musica, at, click, aviso, ctx, play, stop, note, string, mic, micError };
})();
// Almacén en este dispositivo
const Datos = { get(k, d) { try { return JSON.parse(localStorage.getItem('acordes.'+k)) ?? d; } catch { return d; } }, quiet:false, changed:null,
  set(k, v) { try { const s = JSON.stringify(v); if (localStorage.getItem('acordes.'+k) === s) return true; localStorage.setItem('acordes.'+k, s); if (this.changed && !this.quiet) this.changed(k); return true; } catch { return false; } } };
