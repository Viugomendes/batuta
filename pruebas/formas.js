// node pruebas/formas.js: cada forma da las notas de su acorde, se puede pisar con cuatro dedos y lleva bien puesto el nombre CAGED
const fs = require('fs'), vm = require('vm'), F = f => fs.readFileSync(require('path').join(__dirname, '..', f), 'utf8');
const { Q, POSTURAS, Formas } = vm.runInNewContext(F('dsp.js').split('const SR')[0]+F('posturas.js')+F('formas.js').replace(/if \(typeof module.*/, '')+';({ Q, POSTURAS, Formas })');
const mod = (a, n = 12) => ((a%n)+n)%n; let mal = 0, n = 0; const ve = (t, ok, x = '') => { if (!ok) { mal++; console.log('MAL ', t, x); } };
const PUEDE_FALTAR = { '11':[2,4,7], '13':[2,5,7], m11:[2,7] };
let menos = 99; for (const q in Q) for (let r = 0; r < 12; r++) { const L = Formas.lista(r, q); menos = Math.min(menos, L.length); ve(`${r}${q} tiene formas`, L.length > 1, L.length); ve(`${r}${q} sin repetir`, new Set(L.map(x => x.id)).size === L.length);
  for (const { f, d, id, traste } of L) { n++; const t = `${r}${q} ${id}`, P = Q[q][0].map(i => mod(r+i)), S = new Set(f.flatMap((x, s) => x < 0 ? [] : [mod(Formas.AFIN[s]+x)])), on = f.filter(x => x > 0);
    ve(t+' notas', [...S].every(p => P.includes(p))); ve(t+' completa', Q[q][0].every(i => S.has(mod(r+i)) || (PUEDE_FALTAR[q] || (Q[q][0].length > 3 ? [7] : [])).includes(i)));
    ve(t+' cabe en el dibujo', Math.max(...on) <= 4 || Math.max(...on)-traste <= 3); ve(t+' trastes', Math.max(...on) <= 15); ve(t+' dedos', d.length === 6 && f.every((x, i) => (x > 0) === (d[i] > 0) && d[i] <= 4), d.join(''));
    for (const k of [1,2,3,4]) { const s = f.filter((x, i) => d[i] === k); ve(t+' un dedo, un traste', new Set(s).size < 2); } } }
for (const r of [...Array(12).keys()]) { const C = new Set(Formas.lista(r, '').map(x => x.caged?.n)); ve(`${r} mayor tiene las cinco formas`, Formas.ORDEN.every(x => C.has(x)), [...C].join()); }
let distintas = 0;
for (const q in Q) for (let r = 0; r < 12; r++) if (POSTURAS[r+q] && Formas.lista(r, q)[0].id !== POSTURAS[r+q]) { distintas++; console.log('cambia la de siempre:', r+q, POSTURAS[r+q], '->', Formas.lista(r, q)[0].id); }
const c = (r, id) => { const x = Formas.caged(r, '', Formas.lee(id)); return x && x.n+x.traste; }; ve('Solb con forma de Mi', c(6, '244322') === 'Mi2'); ve('Solb con forma de La', c(6, 'x9bbb9') === 'La9'); ve('Do abierto', c(0, 'x32010') === 'Do0');
console.log(mal ? mal+' mal' : `Formas: todo bien, ${n} formas, mínimo ${menos} por acorde`); process.exitCode = mal ? 1 : 0;
