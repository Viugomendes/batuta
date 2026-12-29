// node pruebas/sonido.js — el sonido vuelve solo cuando el sistema deja mudo el audio de la página
const fs = require('fs'), path = require('path'), assert = require('assert');
const src = fs.readFileSync(process.argv[2] || path.join(__dirname, '../sonido.js'), 'utf8'), espera = ms => new Promise(r => setTimeout(r, ms));
function monta({ safari = false } = {}) {
  const todos = [], oyentes = {}, clases = new Set(), on = (t, f) => (oyentes[t] ||= []).push(f), par = () => new Proxy({}, { get:(o, k) => o[k] ?? (() => {}), set:(o, k, v) => (o[k] = v, true) });
  class AC { // reloj de mentira: «roto» es el fallo de iOS, dice running pero no suena
    constructor() { this.state = 'running'; this.sampleRate = 8000; this.t = 0; this.roto = false; this.sonadas = 0; this.pausas = 0; this.destination = {}; todos.push(this); }
    get currentTime() { return this.roto || this.state !== 'running' ? this.t : (this.t += .01); }
    nodo() { return { gain:par(), frequency:par(), threshold:par(), playbackRate:par(), connect:x => x, start:() => { if (!this.roto && this.state === 'running') this.sonadas++; }, stop() {} }; }
    createDynamicsCompressor() { return this.nodo(); } createGain() { return this.nodo(); } createBufferSource() { return this.nodo(); } createOscillator() { return this.nodo(); }
    createBuffer(c, n, r) { const d = new Float32Array(n); return { sampleRate:r, duration:n/r, getChannelData:() => d }; }
    async resume() { if (this.state === 'closed') throw new Error('cerrado'); this.state = 'running'; } async suspend() { this.state = 'suspended'; this.pausas++; } async close() { this.state = 'closed'; } addEventListener() {}
  }
  const document = { hidden:false, documentElement:{ classList:{ toggle:(c, v) => v ? clases.add(c) : clases.delete(c), contains:c => clases.has(c) } }, addEventListener:on };
  const navigator = { mediaDevices:{ getUserMedia:async () => ({ getTracks:() => [] }) } }; if (safari) navigator.audioSession = {};
  const S = new Function('window', 'AudioContext', 'document', 'navigator', 'addEventListener', 'fetch', 'console', src+';return Sonido')({ AudioContext:AC }, AC, document, navigator, on, async () => { throw new Error('sin red'); }, console);
  const lanza = t => (oyentes[t] || []).forEach(f => f({ type:t })), toca = () => { lanza('touchend'); lanza('click'); S.play([[0, [60, 64, 67], 1]], 'guitarra'); };
  return { S, todos, toca, vuelve() { document.hidden = true; lanza('visibilitychange'); document.hidden = false; lanza('visibilitychange'); }, get ac() { return todos.at(-1); } };
}
const casos = {
  async 'vuelve de segundo plano sin sonido'() { const m = monta(); m.toca(); await espera(20); assert.equal(m.ac.sonadas, 3); m.ac.roto = true; m.ac.sonadas = 0; m.vuelve(); m.toca(); assert.equal(m.ac.sonadas, 3); assert.equal(m.todos.filter(a => a.state !== 'closed').length, 1); },
  async 'el reloj se para sin salir de la app'() { const m = monta(); m.toca(); await espera(1700); m.ac.roto = true; m.ac.sonadas = 0; m.toca(); await espera(1700); m.toca(); assert.equal(m.ac.sonadas, 3); },
  async 'reanudar no llega a terminar'() { const m = monta(); m.toca(); await espera(1700); m.ac.state = 'interrupted'; m.ac.sonadas = 0; m.ac.resume = () => new Promise(() => {}); m.toca(); await espera(1700); m.toca(); assert.equal(m.ac.sonadas, 3); },
  async 'si todo va bien no se rehace'() { const m = monta(); for (let i = 0; i < 3; i++) { m.toca(); await espera(800); } assert.equal(m.todos.length, 1); },
  async 'un ejercicio en marcha conserva su reloj'() { const m = monta({ safari:true }); m.toca(); m.S.musica(true); m.vuelve(); await espera(20); m.toca(); assert.equal(m.todos.length, 1); assert.equal(m.ac.pausas, 1); assert.equal(m.ac.state, 'running'); m.S.musica(false); m.toca(); assert.equal(m.todos.length, 2); },
  async 'el micro abierto no se corta, y al cerrarlo se renueva'() { const m = monta(); m.toca(); await espera(20); const h = await m.S.mic(); m.vuelve(); m.toca(); assert.equal(m.todos.length, 1); h.close(); m.toca(); assert.equal(m.todos.length, 2); assert.equal(m.ac.sonadas, 3); }
};
(async () => { let mal = 0; for (const [n, f] of Object.entries(casos)) try { await f(); console.log('bien  '+n); } catch (e) { mal++; console.log('FALLA '+n+': '+e.message.split('\n')[0]); } if (mal) process.exit(1); console.log('Sonido: todo bien'); process.exit(0); })();
