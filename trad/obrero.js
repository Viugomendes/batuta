// Traduce en otro hilo con el motor de Firefox Translations. Cada obrero carga un solo modelo y se cierra al acabar, para gastar poca memoria
onmessage = async ({ data:{ motor, modelo, lexico, vocab, textos } }) => {
  const falla = e => postMessage({ error:String(e?.message || e) });
  try {
    const M = await new Promise((ok, no) => {
      self.Module = { onAbort:no, onRuntimeInitialized() { ok(self.Module); }, instantiateWasm(info, listo) {
        const g = {}; for (const [k, n] of Object.entries({ int8_prepare_a:'int8PrepareAFallback', int8_prepare_b:'int8PrepareBFallback', int8_prepare_b_from_transposed:'int8PrepareBFromTransposedFallback', int8_prepare_b_from_quantized_transposed:'int8PrepareBFromQuantizedTransposedFallback', int8_prepare_bias:'int8PrepareBiasFallback', int8_multiply_and_add_bias:'int8MultiplyAndAddBiasFallback', int8_select_columns_of_b:'int8SelectColumnsOfBFallback' })) g[k] = (...a) => self.Module.asm[n](...a);
        WebAssembly.instantiate(motor, { ...info, wasm_gemm:g }).then(r => listo(r.instance), no); return {}; } };
      importScripts('bergamot-translator-worker.js');
    });
    const mem = (b, n) => { const m = new M.AlignedMemory(b.byteLength, n); m.getByteArrayView().set(new Int8Array(b)); return m; }, voc = new M.AlignedMemoryList(); voc.push_back(mem(vocab, 64));
    const conf = ['beam-size: 1','normalize: 1.0','word-penalty: 0','cpu-threads: 0','gemm-precision: int8shiftAlphaAll','skip-cost: true','alignment: soft','quiet: true','quiet-translation: true','max-length-break: 128','mini-batch-words: 1024','workspace: 16','max-length-factor: 2.0'].join('\n')+'\n';
    const S = new M.BlockingService({ cacheSize:0 }), T = new M.TranslationModel(conf, mem(modelo, 256), mem(lexico, 64), voc, null), out = [];
    for (let i = 0; i < textos.length; i += 16) { // por tandas, para poder contar cómo va
      const v = new M.VectorString(), o = new M.VectorResponseOptions(), t = textos.slice(i, i+16); for (const x of t) { v.push_back(x); o.push_back({ alignment:false, html:false, qualityScores:false }); }
      const r = S.translate(T, v, o); t.forEach((_, j) => out.push(r.get(j).getTranslatedText())); r.delete(); v.delete(); o.delete(); postMessage({ van:out.length });
    }
    postMessage({ textos:out, mb:M.HEAP8.length/1048576 });
  } catch (e) { falla(e); }
};
