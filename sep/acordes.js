// Análisis de una canción: pulsos y afinación con dsp.js, y acordes con ChordNet. Si la red no carga, quedan los acordes de dsp.js
importScripts('../dsp.js', 'chordnet.js'); let ses, LISTA;
onmessage = async ({ data:{ x, y } }) => { try {
  const base = analyze(x, p => postMessage({ p:p*.35 })); if (!ses) try { importScripts('ort.wasm.min.js'); ort.env.wasm.wasmPaths = new URL('./', location.href).href; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1; ort.env.logLevel = 'error'; LISTA = await (await fetch('acordes.json')).json(); ses = await ort.InferenceSession.create('acordes.onnx', { executionProviders:['wasm'] }); } catch (e) { console.warn(e); return postMessage({ ok:{ ...base, simple:1 } }); }
  postMessage({ p:.45 }); let r; try { r = await ChordNet.mejora(ort, ses, LISTA, y, base, { Q, findKey }, p => postMessage({ p })); } catch (e) { console.warn(e); r = { ...base, simple:1 }; } postMessage({ ok:r });
} catch (e) { postMessage({ err:e.message }); } };
