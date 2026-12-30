// Traducción de letras en el propio dispositivo, con los modelos libres de Firefox Translations. La letra no sale de aquí
const Traducir = (() => {
const IDIOMAS = { es:'Español', en:'Inglés', pt:'Portugués' }, PESO = { motor:5174294, 'en-es':25373354, 'es-en':26241052, 'pt-en':25596942, 'en-pt':25866313 };
/* ---------- Funciones puras, se prueban aparte ---------- */
const VOC = { // palabras corrientes que casi nunca coinciden entre los tres
  es:'el la los las y en que un una con por para pero muy yo tú él ella mi es está estoy soy eres hay cuando donde nada más sin al del lo le nos ya si sé qué hoy noche corazón quiero tengo voy siempre todo'.split(' '),
  en:'the and you i to a of in it is my me your that on for with be was not don\'t i\'m it\'s we all so but when this are love know just like no what have do can\'t you\'re'.split(' '),
  pt:'o os a as e em que um uma com por para pra mas eu você ele ela meu minha é está estou sou não há quando onde nada mais sem ao do da no na lhe nós já se só hoje noite coração quero tenho vou sempre tudo de foi tão'.split(' ') };
function detecta(versos) { // es, en, pt, o null si no hay pistas
  const P = versos.join(' ').toLowerCase().replace(/’/g, '\'').match(/[\p{L}']+/gu) || [], n = { es:0, en:0, pt:0 };
  for (const p of P) { for (const k in VOC) if (VOC[k].includes(p)) n[k]++; if (/ñ|ción$|ll/.test(p)) n.es += .5; if (/ã|õ|ç|ê|ô|nh|lh/.test(p)) n.pt += 1.5; }
  const [a, b] = Object.entries(n).sort((x, y) => y[1]-x[1]); return a[1] > b[1] ? a[0] : null;
}
const camino = (de, a) => de === a ? [] : [de+'-'+a].filter(k => PESO[k]).concat(PESO[de+'-'+a] ? [] : [de+'-en', 'en-'+a]); // sin modelo directo, se pasa por el inglés
// Con un punto al final el modelo entiende que la frase está completa y acierta más; luego se quita
const cierra = x => /[.!?…]["»”)]*$/.test(x) ? x : x.replace(/[\s,;:–-]+$/, '')+'.';
function limpia(orig, t) { t = t.trim(); if (!/\.["»”)]*$/.test(orig.trim())) t = t.replace(/([^.])\.(["»”)]*)$/, '$1$2'); const c = orig.trim().match(/\p{L}/u)?.[0]; return c && c === c.toLowerCase() && c !== c.toUpperCase() && !/^\P{L}*I\b/u.test(t) ? t.replace(/\p{L}/u, x => x.toLowerCase()) : t; }
/* ---------- Descarga y traducción ---------- */
async function baja(ruta, suma) { // el service worker la guarda: solo se baja una vez
  const r = await fetch('trad/'+ruta); if (!r.ok) throw Error('red'); const l = r.body.getReader(), P = []; for (;;) { const { done, value } = await l.read(); if (done) break; P.push(value); suma(value.length); } return new Blob(P);
}
const infla = async b => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const pasa = (d, textos, cuenta) => new Promise((ok, no) => { const w = new Worker('trad/obrero.js'), fin = f => x => { w.terminate(); f(x); };
  w.onmessage = ({ data:m }) => m.error ? fin(no)(Error(m.error)) : m.textos ? fin(ok)(m.textos) : cuenta(m.van); w.onerror = e => fin(no)(Error(e.message || 'obrero')); w.postMessage({ ...d, textos }, [d.modelo, d.lexico, d.vocab]); });
const vale = () => typeof DecompressionStream === 'function' && typeof WebAssembly === 'object' && typeof Worker === 'function';
async function versos(V, de, a, avisa) { // V: versos distintos; devuelve { verso: traducción }
  const K = camino(de, a), total = PESO.motor+K.reduce((n, k) => n+PESO[k], 0); let van = 0; const suma = n => avisa('baja', Math.min(1, (van += n)/total));
  const motor = await (await baja('bergamot-translator-worker.wasm', suma)).arrayBuffer(), B = []; for (const k of K) B.push(await Promise.all(['modelo','lexico','vocab'].map(f => baja(`${k}/${f}.gz`, suma))));
  let t = V.map(cierra); for (let i = 0; i < K.length; i++) { avisa('trad', i/K.length); const [modelo, lexico, vocab] = await Promise.all(B[i].map(infla)); t = await pasa({ motor, modelo, lexico, vocab }, t, n => avisa('trad', (i+n/V.length)/K.length)); }
  return Object.fromEntries(V.map((v, i) => [v, limpia(v, t[i])]));
}
const peso = (de, a) => Math.round((PESO.motor+camino(de, a).reduce((n, k) => n+PESO[k], 0))/1e6);
return { IDIOMAS, peso, detecta, camino, cierra, limpia, versos, vale };
})();
if (typeof module === 'object') module.exports = Traducir;
