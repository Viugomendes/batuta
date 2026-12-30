// node pruebas/letra.js
const T = require('../traducir.js'), A = require('assert');
A.equal(T.detecta(['I left my coat on the kitchen chair', 'And the rain came in']), 'en');
A.equal(T.detecta(['Dejé mi abrigo en la silla', 'y la lluvia entró por la puerta']), 'es');
A.equal(T.detecta(['Deixei a saudade na beira do mar', 'e o vento levou meu violão']), 'pt');
A.equal(T.detecta(['La la la']) === 'pt', false);
A.deepEqual(T.camino('pt', 'es'), ['pt-en', 'en-es']); A.deepEqual(T.camino('en', 'es'), ['en-es']);
A.equal(T.cierra('Walking home,'), 'Walking home.'); A.equal(T.cierra('Why?'), 'Why?');
A.equal(T.limpia('walking home', 'Caminar a casa.'), 'caminar a casa'); A.equal(T.limpia('Fin.', 'The end.'), 'The end.'); A.equal(T.limpia('Wait...', 'Espera...'), 'Espera...'); A.equal(T.limpia('voy a casa', 'I go home.'), 'I go home');
console.log('letra: bien');
