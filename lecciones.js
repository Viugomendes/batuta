// Curso de ritmos: solo datos. Los patrones son los comunes de cada estilo o propios de Batuta; no hay canciones ni métodos copiados.
// Cada casilla de p es una letra, o un grupo separado por espacios.
//   Rasgueo: D abajo con acento, d abajo, U arriba con acento, u arriba, x apagado, g golpe en la tapa, G golpe y abajo a la vez, da dm di abajo con ese dedo, ui índice arriba, - la mano pasa sin tocar
//   Dedos (ded): p pulgar, q pulgar en el otro bajo, i m a, - nada
// c: tiempos del compás. s: casillas por tiempo. ac: acordes con los tiempos que dura cada uno. n1: primer número de la cuenta. fu: tiempos fuertes
// pal: qué se palmea (todo, acentos, pulgar o dedos)
const Lecciones = (() => {
const AC = { // [6.ª a 1.ª cuerda, otro bajo para el pulgar: [cuerda, traste]]
  Do:['x32010',[0,3]], Sol:['320003',[2,0]], Re:['xx0232',[1,0]], La:['x02220',[0,0]], Mi:['022100',[1,2]], Lam:['x02210',[0,0]], Mim:['022000',[1,2]], Rem:['xx0231',[1,0]], Si7:['x21202',[0,2]], Mi7:['020100',[1,2]],
  Lam7:['x02010',[0,0]], Rem7:['xx0211',[1,0]], Sol7:['320001',[2,0]], Domaj7:['x32000',[0,3]], Rem9:['x5355x'], Sol13:['3x345x'], Domaj9:['x3243x'],
  Fa:['133200'], SolF:['320000'], Sib:['x13330'], DoF:['x32010'] };
const NOM = { SolF:'Sol', DoF:'Do' };
const pop = 'Sol:4 Re:4 Mim:4 Do:4', suave = 'Lam:4 Do:4 Sol:4 Mim:4', arriba = 'Lam:4 SolF:4 Fa:4 Mi:4', medio = 'Rem:4 DoF:4 Sib:4 La:4', sol = 'Mi:2 Fa:7 Mi:3';
const U = [
{ id:'abajo', n:'Solo hacia abajo', g:'El pulso, antes que nada.', l:[
  { id:'negras', n:'Uno por tiempo', g:'Cuatro rasgueos iguales por compás.', t:'Marca el pulso con el pie y deja caer la mano a la vez. El primero de cada compás, un poco más fuerte.', c:4, s:1, p:'Dddd', ac:pop, bpm:60, max:110 },
  { id:'dosycuatro', n:'Fuerte en el 2 y el 4', g:'Los mismos golpes, con el acento cambiado.', t:'No toques más fuerte todo el compás: toca más flojo el 1 y el 3.', c:4, s:1, p:'dDdD', ac:pop, bpm:60, max:110 },
  { id:'vals', n:'Vals', g:'Tres tiempos: uno fuerte y dos flojos.', t:'Cuenta «un, dos, tres». En el 1 busca las cuerdas graves, y en el 2 y el 3 las agudas.', c:3, s:1, p:'Ddd', ac:'Do:3 Lam:3 Rem:3 Sol:3', bpm:80, max:140 },
  { id:'seis', n:'Balada de seis', g:'Seis golpes en dos grupos de tres.', t:'Fuerte en el 1 y en el 4. El cuerpo se mece dos veces por compás.', c:6, s:1, p:'DddDdd', fu:[0,3], ac:'Lam:6 Sol:6 Do:6 Mi:6', bpm:110, max:180 } ] },
{ id:'subebaja', n:'Arriba y abajo', g:'La mano no se para nunca.', l:[
  { id:'corcheas', n:'Todo seguido', g:'Abajo en el número, arriba en la «y».', t:'Al subir, roza solo las tres o cuatro cuerdas agudas. La muñeca va suelta.', c:4, s:2, p:'DuduDudu', ac:pop, bpm:60, max:110 },
  { id:'popbasico', n:'Pop básico', g:'El que sirve para casi todo.', t:'En la «y» del 1 y en la del 3 la mano sube igual, pero sin tocar las cuerdas.', c:4, s:2, p:'D-duD-du', ac:pop, bpm:60, max:120 },
  { id:'valsmovido', n:'Vals movido', g:'El vals, con dos subidas.', t:'El 1 suena solo. Las subidas van en la «y» del 2 y en la del 3.', c:3, s:2, p:'D-dudu', ac:'Do:3 Lam:3 Rem:3 Sol:3', bpm:70, max:130 } ] },
{ id:'silencios', n:'Silencios', g:'Lo que no suena también lleva el ritmo.', l:[
  { id:'poprock', n:'El 3 vacío', g:'La mano pasa por el 3 sin tocar.', t:'Es el salto que más cuesta: después de subir en la «y» del 2, baja en el aire y vuelve a subir tocando.', c:4, s:2, p:'D-du-udu', ac:pop, bpm:60, max:120 },
  { id:'folk', n:'Folk', g:'El 3 vacío y un final corto.', t:'El compás acaba en el 4. Deja la última «y» en silencio, que respire.', c:4, s:2, p:'D-du-ud-', ac:suave, bpm:60, max:120 },
  { id:'contratiempo', n:'Contratiempo', g:'Solo suenan las «y».', t:'Baja en el aire en cada número y toca al subir. Corta el sonido levantando un poco los dedos del acorde.', c:4, s:2, p:'-u-u-u-u', ac:'Lam:4 Rem:4 Lam:4 Mi:4', bpm:60, max:110 } ] },
{ id:'apagados', n:'Apagados', g:'La guitarra también es percusión.', l:[
  { id:'dosapagados', n:'Apagar el 2 y el 4', g:'Acorde, golpe seco, acorde, golpe seco.', t:'Al bajar, apoya el canto de la mano en las cuerdas en el mismo momento en que las tocas.', c:4, s:1, p:'DxDx', ac:pop, bpm:60, max:110 },
  { id:'apagadopop', n:'Pop con golpe seco', g:'El pop básico, con percusión.', t:'El golpe seco cae en el 2 y en el 4, y tras él vuelves a subir sonando.', c:4, s:2, p:'D-xuD-xu', ac:pop, bpm:60, max:115 },
  { id:'funk', n:'Funk apagado', g:'Casi todo es percusión.', t:'Afloja la mano izquierda sin soltar las cuerdas para apagar, y aprieta solo cuando suena el acorde.', c:4, s:2, p:'Dxxudxxu', ac:'Mim:4 La:4 Mim:4 La:4', bpm:60, max:120 } ] },
{ id:'sincopas', n:'Síncopas', g:'El acento cae donde no te lo esperas.', l:[
  { id:'tresdos', n:'Tres, tres, dos', g:'Tres acentos que no caen con el pulso.', t:'Cuenta ocho corcheas: «un dos tres, un dos tres, un dos». Toca en cada «un».', c:4, s:2, p:'D--U--D-', ac:pop, bpm:60, max:120 },
  { id:'rock', n:'Rock', g:'Subidas que empujan el compás.', t:'El 2 y el 4 llevan el peso. En el 3 la mano baja en el aire.', c:4, s:2, p:'d-Du-uDu', ac:'Lam:4 Sol:4 Re:4 Lam:4', bpm:60, max:120 },
  { id:'dieciseis', n:'Cuatro por tiempo', g:'La mano va el doble de rápido.', t:'Cuenta «un-e-y-a». Empieza muy lento: la mano baja en el número y en la «y», y sube en la «e» y en la «a».', c:4, s:4, p:'D--uxu-u-udux-du', ac:'Mim:4 Sol:4 La:4 Do:4', bpm:46, max:90 } ] },
{ id:'dedilhado', n:'Con los dedos', g:'Punteo de dedos, o dedilhado. Pulgar (p) en el bajo; índice (i), medio (m) y anular (a) en las tres cuerdas agudas.', ded:1, l:[
  { id:'pima', n:'P, i, m, a', g:'Una nota por dedo, de grave a agudo.', t:'Cada dedo tiene su cuerda: i en la 3.ª, m en la 2.ª y a en la 1.ª. Solo el pulgar cambia de cuerda con el acorde.', c:4, s:1, p:'pima', ac:'Lam:4 Mim:4 Lam:4 Mim:4', bpm:60, max:120 },
  { id:'idayvuelta', n:'Ida y vuelta', g:'Subes hasta el anular y vuelves.', t:'Que no se note qué dedo toca: todas las notas igual de fuertes menos el pulgar.', c:4, s:2, p:'pimamima', ac:'Do:4 Sol:4 Lam:4 Rem:4', bpm:50, max:100 },
  { id:'valsdedos', n:'Vals con pinza', g:'Bajo y dos pellizcos.', t:'En la pinza, i, m y a tiran a la vez hacia la palma. Más suave que el bajo.', c:3, s:1, p:'p ima ima', ac:'Do:3 Sol:3 Lam:3 Rem:3', bpm:70, max:140 },
  { id:'valsarpegio', n:'Vals en arpegio', g:'Seis notas en tres tiempos.', t:'Deja sonar cada nota hasta que vuelva a tocarle a su cuerda.', c:3, s:2, p:'pimami', ac:'Do:3 Sol:3 Lam:3 Rem:3', bpm:60, max:120 },
  { id:'doblebajo', n:'El pulgar camina', g:'El bajo alterna dos cuerdas.', t:'Practica primero el pulgar solo, hasta que vaya sin pensar. Luego añade los dedos.', c:4, s:2, p:'p i m i q i m i', ac:'Do:4 Lam:4 Sol:4 Mim:4', bpm:50, max:110 },
  { id:'pinzabajo', n:'Melodía y bajo a la vez', g:'Pulgar y anular pellizcan juntos.', t:'El anular lleva la melodía: que sea la nota que más se oye.', c:4, s:2, p:'pa i m i qa i m i', ac:'Do:4 Lam:4 Rem:4 Sol:4', bpm:50, max:100 } ] },
{ id:'bossa', n:'Bossa nova', g:'El pulgar es el bombo y los dedos cantan por encima. Sin swing y sin prisa.', ded:1, nota:'Patrones de enseñanza, los más habituales en las fuentes consultadas. Cada guitarrista tiene los suyos.', l:[
  { id:'bossapulgar', n:'El pulgar, solo', g:'Bajo en el 1 y en el 3.', t:'Es un reloj: pase lo que pase arriba, no se mueve de ahí.', c:4, s:2, p:'p---q---', ac:'Lam7:4 Rem7:4 Sol7:4 Domaj7:4', bpm:60, max:130, pal:'pulgar' },
  { id:'bossafuera', n:'Dedos fuera del pulso', g:'El acorde suena en la «y» del 2 y del 4.', t:'Los tres dedos tiran a la vez. Di «un, dos-Y, tres, cuatro-Y».', c:4, s:2, p:'p - - ima q - - ima', ac:'Lam7:4 Rem7:4 Sol7:4 Domaj7:4', bpm:60, max:120, pal:'dedos' },
  { id:'bossauno', n:'Bossa de un compás', g:'El primer patrón que ya suena a bossa.', t:'Acorde en el 1, en el 2 y en la «y» del 3. El último es el que balancea.', c:4, s:2, p:'pima - ima - q ima - -', ac:'Lam7:4 Rem7:4 Mi7:4 Lam7:4', bpm:60, max:130, pal:'dedos' },
  { id:'bossados', n:'Bossa de dos compases', g:'El patrón completo.', t:'Apréndete cada compás por separado. El primero: 1, «y» del 2 y 4. El segundo: 2 y «y» del 3.', c:4, s:2, p:'pima - - ima q - ima - p - ima - q ima - -', ac:'Lam7:8 Rem7:8 Sol7:8 Domaj7:8', bpm:60, max:130, pal:'dedos' },
  { id:'bossaacordes', n:'Con acordes de bossa', g:'Novenas y trecenas en la cadencia de siempre: ii, V, I.', t:'Aquí los dedos tocan las cuerdas 4.ª, 3.ª y 2.ª, y el pulgar repite el mismo bajo. No toques la 1.ª.', c:4, s:2, p:'pima - - ima p - ima - p - ima - p ima - -', ac:'Rem9:8 Sol13:8 Domaj9:16', bpm:60, max:130, pal:'dedos', ima:2 } ] },
{ id:'flamenco', n:'Flamenco', g:'Los acordes, la mano derecha y los compases para empezar.', nota:'Los compases y los acentos están contrastados con varias fuentes. Los rasgueos son una versión simplificada para empezar y el reparto de los acordes por tiempos es orientativo: no los ha revisado un profesor de flamenco.', l:[
  { id:'porarriba', n:'Acordes por arriba', g:'La menor, Sol, Fa y Mi: la cadencia andaluza.', t:'«Por arriba» es descansar en Mi. El Fa lleva la 1.ª y la 2.ª cuerda al aire: ese roce es el que suena a flamenco.', c:4, s:1, p:'Dddd', ac:arriba, bpm:60, max:110 },
  { id:'pormedio', n:'Acordes por medio', g:'La misma cadencia, descansando en La.', t:'«Por medio» son Re menor, Do, Si bemol y La. En el Si bemol, deja la 1.ª cuerda al aire.', c:4, s:1, p:'Dddd', ac:medio, bpm:60, max:110 },
  { id:'golpe', n:'El golpe', g:'Un toque en la tapa a la vez que rasgueas.', t:'El índice baja y el anular golpea la tapa. Hazlo solo si tu guitarra tiene golpeador, la lámina que la protege. Si no, da el golpe en las cuerdas apagadas.', c:4, s:1, p:'GdGd', ac:arriba, bpm:60, max:110 },
  { id:'rasgueado', n:'Rasgueado de cuatro', g:'Anular, medio, índice, e índice hacia arriba.', t:'Los dedos salen uno a uno, como si soltaras agua. Lento y que los cuatro suenen igual. Si se tensa la mano, para.', c:4, s:4, p:'da dm di ui da dm di ui da dm di ui da dm di ui', fu:[0,4,8,12], ac:arriba, bpm:40, max:80, pal:'acentos' },
  { id:'rumba', n:'Rumba', g:'Acentos en el 1, la «y» del 2 y el 4.', t:'En el 3, la palma cae sobre las cuerdas y las apaga. El acento de la «y» del 2 va hacia arriba.', c:4, s:2, p:'DudUxuDu', ac:arriba, bpm:70, max:120 },
  { id:'tangos', n:'Tangos', g:'El 1 se calla y suenan el 2, el 3 y el 4.', t:'En el 1, golpe suave o pie. Un compás de Si bemol y otro de La.', c:4, s:2, p:'g-D-D-du', ac:'Sib:4 La:4', bpm:70, max:130 },
  { id:'fandangos', n:'Fandangos de Huelva', g:'Seis tiempos, con peso en el 3 y en el 5.', t:'Tras cada acento va un golpe, en el 4 y en el 6. Otras fuentes cuentan los acentos cada tres tiempos: escucha varios y elige.', c:6, s:1, p:'ddDgDg', ac:'Lam:6 SolF:6 Fa:6 Mi:6', bpm:100, max:180, pal:'acentos' },
  { id:'solea', n:'Soleá', g:'Doce tiempos: 3, 6, 8, 10 y 12.', t:'Primero dilo en alto, subiendo la voz en los acentos. Entra Fa en el 3 y descansa en Mi en el 10.', c:12, s:1, p:'ddDggDdDdDgG', ac:sol, bpm:70, max:120, pal:'acentos' },
  { id:'alegrias', n:'Alegrías', g:'El compás de la soleá, en tono mayor y más vivo.', t:'Los mismos acentos que la soleá. Aquí se va a Si7 y se vuelve a Mi, y suena alegre.', c:12, s:1, p:'ddDggDdDdDgG', ac:'Mi:2 Si7:7 Mi:3', bpm:100, max:170, pal:'acentos' },
  { id:'bulerias', n:'Bulerías', g:'Los mismos doce tiempos, rápidos y empezando en el 12.', t:'Cuenta «doce, un, dos, tres…». La en el 12, Si bemol en el 3 y vuelta a La en el 10. A veces el acento del 6 pasa al 7.', c:12, s:1, n1:12, p:'DggDggDdDdDg', ac:'La:3 Sib:7 La:2', bpm:110, max:220, pal:'acentos' } ] }
];
const casillas = p => p.includes(' ') ? p.split(' ') : [...p];
const acordes = l => (Array.isArray(l.ac) ? l.ac : l.ac.split(' ').map(x => { const [k, n] = x.split(':'); return [k, +n]; }));
const postura = k => ({ n:NOM[k] || k, f:[...AC[k][0]].map(x => x === 'x' ? -1 : +x), q:AC[k][1] });
const todas = U.flatMap(u => u.l.map(l => ({ ...l, ded:u.ded, u:u.id })));
// Casillas que hay que palmear: índices dentro del patrón
function palmas(l) { const P = casillas(l.p), que = l.pal || (l.ded ? 'pulgar' : 'todo'); return P.flatMap((c, i) => c !== '-' && (que === 'todo' || (que === 'pulgar' ? /[pq]/.test(c) : que === 'dedos' ? /[ima]/.test(c) : l.fu ? l.fu.includes(i) : /[DUG]/.test(c))) ? [i] : []); }
const cuenta = (l, i) => { const t = Math.floor(i/l.s), r = i%l.s, n = (t+(l.n1 || 1)-1)%l.c+1; return r ? (l.s === 4 ? ['', 'e', 'y', 'a'][r] : 'y') : String(n); };
return { U, todas, casillas, acordes, postura, palmas, cuenta, AC };
})();
if (typeof module === 'object') module.exports = Lecciones;
