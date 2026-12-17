const test = require('node:test');
const assert = require('node:assert');

const { restaurarPartida } = require('../js/logica/estado.js');
const puzles = require('../js/logica/puzles.js');
const { verEscena, viajar, recoger } = require('../js/logica/escena.js');
const { crearConversacion } = require('../js/logica/dialogo.js');
const { listarPistas } = require('../js/logica/cuaderno.js');
require('./estados/puzle7.js');

const { mosaico, leones } = puzles;
const recargar = partida => restaurarPartida(JSON.parse(JSON.stringify(partida)));
const nueva = () => recargar(Juego.estadosPrueba['puzle6']);
const girar = (partida, baldosa, veces) => { for (let vez = 0; vez < veces; vez++) mosaico.girar(partida, baldosa); };

// Coloca las cinco que faltan y endereza las tres giradas.
function resolverMosaico(partida) {
  mosaico.HUECOS_LIBRES.forEach(hueco => mosaico.mover(partida, hueco, hueco));
  girar(partida, '13', 2);
  girar(partida, '31', 3);
  girar(partida, '43', 1);
}

const temasDeRemedios = partida => crearConversacion(partida, 'remedios').opciones()
  .filter(opcion => opcion.tipo === 'tema').map(opcion => opcion.id);

// Elige un tema de Remedios y apunta lo que da cada línea, como hace app.js.
function preguntar(partida, tema) {
  const conversacion = crearConversacion(partida, 'remedios');
  const lineas = [...conversacion.empezar(), ...conversacion.elegirTema(tema)];
  lineas.forEach(linea => conversacion.anotar(linea));
  conversacion.terminar();
}

test('CA-4-04 el mosaico solo se resuelve con las 16 baldosas en su sitio y giro, y da el Código 3/3', () => {
  const partida = nueva();
  assert.strictEqual(mosaico.comprobar(partida), 'incompleto');
  assert.ok(!temasDeRemedios(partida).includes('remedios-inscripcion'));
  resolverMosaico(partida);
  girar(partida, '22', 1);
  assert.strictEqual(mosaico.comprobar(partida), 'cortada');
  girar(partida, '22', 3);
  mosaico.mover(partida, '12', null);
  mosaico.mover(partida, 'ajena-izq', '12');
  assert.strictEqual(mosaico.comprobar(partida), 'cortada');
  mosaico.mover(partida, '12', '12');
  // La 1·4 no lleva línea: vale con cualquier giro.
  girar(partida, '14', 1);
  assert.strictEqual(mosaico.comprobar(partida), 'resuelto');
  assert.ok(partida.puzlesResueltos.includes(6));
  preguntar(partida, 'remedios-inscripcion');
  assert.strictEqual(listarPistas(partida).find(pista => pista.id === 'inscripcion').codigo, 3);
  assert.ok(temasDeRemedios(partida).includes('remedios-leones'));
});

test('el mosaico empieza con cinco huecos y tres giradas, y las que venían puestas no se mueven', () => {
  const partida = nueva();
  assert.deepStrictEqual(mosaico.HUECOS_LIBRES, ['12', '21', '24', '33', '42']);
  assert.deepStrictEqual(mosaico.SUELTAS, ['33', 'ajena-izq', '12', '42', '24', 'ajena-der', '21']);
  assert.deepStrictEqual(mosaico.malGiradas(partida), ['13', '31', '43']);
  assert.deepStrictEqual(['13', '31', '43'].map(baldosa => mosaico.giroDe(partida, baldosa)), [180, 90, 270]);
  assert.strictEqual(mosaico.mover(partida, '11', '12'), false);
  assert.strictEqual(mosaico.mover(partida, '12', '11'), false);
});

test('CA-4-12 el mosaico a medias se conserva al guardar, y lo que no cuadre se descarta', () => {
  const partida = nueva();
  mosaico.mover(partida, '33', '12');
  mosaico.girar(partida, '33');
  const cargada = recargar(partida);
  assert.deepStrictEqual(mosaico.colocadasDe(cargada), { 12: '33' });
  assert.strictEqual(mosaico.giroDe(cargada, '33'), 90);
  cargada.progresoPuzles[6] = { huecos: { 11: '12', 12: '33', 21: '33', 24: 'nada' }, giros: { 13: 45 } };
  assert.deepStrictEqual(mosaico.colocadasDe(cargada), { 12: '33' });
  assert.strictEqual(mosaico.giroDe(cargada, '13'), 180);
});

test('CA-4-05 los leones se abren con XII, III, VII, X, I, VI y uno fuera de orden apaga todos', () => {
  const partida = recargar(Juego.estadosPrueba['puzle7']);
  assert.strictEqual(leones.despertar(partida, 12), 'despierto');
  assert.strictEqual(leones.despertar(partida, 3), 'despierto');
  assert.deepStrictEqual(leones.despiertosDe(recargar(partida)), [12, 3]);
  assert.strictEqual(leones.despertar(partida, 10), 'apagados');
  assert.deepStrictEqual(leones.despiertosDe(partida), []);
  const resultados = [12, 3, 7, 10, 1, 6].map(hora => leones.despertar(partida, hora));
  assert.deepStrictEqual(resultados, ['despierto', 'despierto', 'despierto', 'despierto', 'despierto', 'resuelto']);
  assert.ok(partida.puzlesResueltos.includes(7));
  const escena = verEscena(partida);
  assert.ok(!escena.zonas.some(zona => zona.id === 'fuente'));
  assert.deepStrictEqual(escena.salidas.map(salida => salida.destino), ['puerta-justicia', 'tuneles']);
  assert.strictEqual(escena.fondo, 'assets/fondos/patio-leones-escalera.webp');
});

// Recorrido como lo hace el jugador: solo por salidas y zonas que la escena enseña en cada momento.
test('CA-4-06 el Acto II se completa entero desde ?prueba=acto2 hasta abrir la salida a los túneles', () => {
  const partida = recargar(Juego.estadosPrueba['acto2']);
  const salidas = () => verEscena(partida).salidas.map(salida => salida.destino);
  const ir = (...destinos) => destinos.forEach(destino => {
    assert.ok(salidas().includes(destino), `falta la salida a ${destino} en ${partida.pantalla}`);
    viajar(partida, destino);
  });
  const pulsar = id => {
    const zona = verEscena(partida).zonas.find(actual => actual.id === id);
    assert.ok(zona, `falta la zona ${id} en ${partida.pantalla}`);
    recoger(partida, zona);
    return zona;
  };
  const hablar = (personaje, tema) => {
    assert.ok(verEscena(partida).figuras.some(figura => figura.id === personaje), `no está ${personaje}`);
    const conversacion = crearConversacion(partida, personaje);
    const lineas = conversacion.empezar();
    lineas.push(...conversacion.elegirTema(tema));
    lineas.forEach(linea => conversacion.anotar(linea));
    conversacion.terminar();
  };

  assert.ok(puzles.transicionPendiente(partida));
  puzles.verTransicion(partida);
  assert.strictEqual(pulsar('mosaico').puzle, 6);
  ir('plaza-nueva', 'carrera-darro', 'taller-aurelio', 'mirador-san-nicolas');
  hablar('whitfield', 'whitfield-mosaico');
  assert.ok(partida.pistas.includes('dibujo-mosaico'));
  ir('taller-aurelio', 'carrera-darro', 'plaza-nueva', 'puerta-justicia');
  resolverMosaico(partida);
  assert.strictEqual(mosaico.comprobar(partida), 'resuelto');
  hablar('remedios', 'remedios-inscripcion');
  hablar('remedios', 'remedios-leones');
  ir('torre-vela');
  pulsar('relieve');
  ir('puerta-justicia', 'patio-leones');
  assert.ok(!salidas().includes('tuneles'));
  assert.strictEqual(pulsar('fuente').puzle, 7);
  leones.ORDEN.forEach(hora => leones.despertar(partida, hora));
  ir('tuneles');
});

test('CA-4-14 sin el puzle 6 la fuente solo da el comentario; con él abre el puzle 7', () => {
  const fuente = partida => verEscena(partida).zonas.filter(zona => zona.id === 'fuente')
    .map(zona => [zona.puzle, zona.comentario]);
  const partida = recargar(Juego.estadosPrueba['puzle7']);
  assert.deepStrictEqual(fuente(partida), [[7, undefined]]);
  partida.puzlesResueltos = partida.puzlesResueltos.filter(puzle => puzle !== 6);
  assert.deepStrictEqual(fuente(partida), [[undefined, 'PL-fuente']]);
});

test('CA-4-10 en el Acto II el mosaico abre el puzle, con el dibujo en el cuaderno; resuelto, queda en el muro', () => {
  const partida = nueva();
  const zonaMosaico = () => verEscena(partida).zonas.filter(zona => zona.id === 'mosaico');
  assert.deepStrictEqual(zonaMosaico().map(zona => zona.puzle), [6]);
  assert.ok(listarPistas(partida).some(pista => pista.id === 'dibujo-mosaico'));
  resolverMosaico(partida);
  mosaico.comprobar(partida);
  assert.deepStrictEqual(zonaMosaico().map(zona => [zona.puzle, zona.imagen]),
    [[undefined, 'assets/puzles/p6-mosaico.webp']]);
});
