// node pruebas/cifra.js — título, artista y tono según lo que se pegue o se comparta
const C = require('../cifra.js'), assert = require('assert');
const HOJA = '[Primeira Parte]\n\n\u200b A\n\u200bNoite feliz, noite feliz\n\u200bE          A\n\u200bÓ senhor, Deus de amor';
const es = (m, title, artista, tono) => { assert.deepEqual([m.title, m.artista, m.tono], [title, artista, tono]); return m; };
let m = es(C.lee('Pular para o conteúdo\n\nMais praticidade no app do Cifra Club\nUse grátis para Android ou iOS.\n\nNoite Feliz\nNatal\n\n\n\nTom: A\n'+HOJA+'\nComposição: Franz Gruber e Joseph Mohr\n\nEssa informação está errada?'), 'Noite Feliz', 'Natal', 'A'); // ordenador
assert(m.texto.startsWith('[Primeira Parte]') && !/Tom:|Composi|praticidade/.test(m.texto) && m.texto.includes('\nE          A\n'));
es(C.lee('Pular para o conteúdo\nNoite Feliz\nNatal\n\n\nTom: A\n'+HOJA), 'Noite Feliz', 'Natal', 'A'); // móvil
es(C.lee('Noite Feliz\nNatal\nTom: F#m\n'+HOJA), 'Noite Feliz', 'Natal', 'F#m'); // selección desde el título
es(C.lee('Tom: A\n'+HOJA), '', '', 'A'); m = es(C.lee(HOJA), '', '', ''); assert(m.texto.includes('Noite feliz'));
m = C.lee('Tom: A (forma dos acordes no tom de G)\nCapotraste na 2ª casa\n'+HOJA); assert(/Tom: A/.test(m.texto) && /Capotraste/.test(m.texto));
es(C.lee('Título: La canción\nArtista: Alguien\n'+HOJA), 'La canción', 'Alguien', ''); es(C.lee('{title: La canción}\n{artist: Alguien}\n'+HOJA), 'La canción', 'Alguien', '');
m = es(C.lee('"'+HOJA+'"\nhttps://www.cifraclub.com.br/natal/noite-feliz/#:~:text=Noite'), 'Noite feliz', 'Natal', ''); assert(!/"|http/.test(m.texto)); assert.equal(m.enlace, 'https://www.cifraclub.com.br/natal/noite-feliz/');
// La letra que lleva «Tom:» muy abajo o líneas largas encima no se toma por título
m = C.lee(HOJA+'\nTom: B\n A\nOutra vez'); assert.equal(m.title, ''); assert(m.texto.includes('Primeira'));
// Compartir
const S = (a, b, c) => C.compartido({ titulo:a, texto:b, enlace:c }), U = 'https://www.cifraclub.com.br/legiao-urbana/tempo-perdido/';
for (const x of [S('Tempo Perdido - Legião Urbana - Cifra Club', U), S('Tempo Perdido - Legião Urbana - Cifra Club', '', U)]) { es(x, 'Tempo Perdido', 'Legião Urbana', ''); assert.equal(x.enlace, U); assert.equal(x.texto, ''); }
es(S('', U), 'Tempo perdido', 'Legiao Urbana', ''); assert(S('', U).aprox); es(S('', 'Olha essa cifra '+U+'simplificada.html'), 'Tempo perdido', 'Legiao Urbana', ''); es(S('Tempo Perdido - Legião Urbana - Cifra Club', HOJA+'\n'+U), 'Tempo Perdido', 'Legião Urbana', '');
for (const x of ['https://www.cifraclub.com.br/', 'https://www.cifraclub.com.br/legiao-urbana/', 'https://www.cifraclub.com.br/academy/cursos/', 'https://malo.com/cifraclub.com.br.html', 'https://notcifraclub.com/a/b/', 'https://ejemplo.com/a/b']) assert.equal(C.deEnlace(x), null, x);
const URL_LISTA = 'https://www.cifraclub.com.br/@43123914/repertorio/51055173/';
assert.equal(C.deListaEnlace('Mira esta lista: '+URL_LISTA), URL_LISTA);
assert.equal(C.deListaEnlace('cifraclub.com.br/@usuario/repertorio/123'), 'https://www.cifraclub.com.br/@usuario/repertorio/123/');
const URL_MUSICO = 'https://www.cifraclub.com.br/musico/49639055/repertorio/22938885/';
assert.equal(C.deListaEnlace('https://www.cifraclub.com/musico/49639055/repertorio/22938885/'), URL_MUSICO);
assert.equal(C.deListaEnlace(URL_MUSICO), URL_MUSICO);
assert.equal(C.deListaEnlace('https://www.cifraclub.com.br/legiao-urbana/tempo-perdido/'), null);
assert.equal(C.deListaEnlace('https://www.cifraclub.com.br/musico/49639055/'), null);
assert.equal(C.deListaEnlace('https://www.cifraclub.com.br/@43123914/repertorio/'), null);
assert.equal(C.deEnlace(URL_LISTA), null);
assert.equal(C.deEnlace('https://www.cifraclub.com/support/home/'), null);
// Listas
const X = C.lista([{ href:'https://www.cifraclub.com.br/legiao-urbana/tempo-perdido/#instrument=guitar', textos:['Tempo Perdido Legião Urbana','Tempo Perdido','Legião Urbana'] }, { href:'https://www.cifraclub.com/legiao-urbana/tempo-perdido/simplificada.html', textos:[] }, { href:'https://www.cifraclub.com.br/grupo/gota-dagua/', textos:['1',"Gota d'Água - Grupo"] }, { href:'https://www.cifraclub.com.br/estilos/mpb/', textos:['MPB'] }, { href:'https://www.cifraclub.com.br/musico/1/favoritos/', textos:['Listas'] }]);
assert.deepEqual(X, [{ title:'Tempo Perdido', artista:'Legião Urbana', enlace:U }, { title:"Gota d'Água", artista:'Grupo', enlace:'https://www.cifraclub.com.br/grupo/gota-dagua/' }]);
assert.deepEqual(C.listaTexto('1. Uno - Alguien\nMenú\n2) Dos – Otra gente'), [{ title:'Uno', artista:'Alguien' }, { title:'Dos', artista:'Otra gente' }]); assert.equal(C.listaTexto(U)[0].title, 'Tempo perdido');
assert.equal(C.norma('Legião  Urbana!'), 'legiao urbana'); console.log('Cifra: todo bien');
