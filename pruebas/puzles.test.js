const test = require('node:test');
const assert = require('node:assert');

const { crearPartida, restaurarPartida } = require('../js/logica/estado.js');
const puzles = require('../js/logica/puzles.js');
const { verEscena } = require('../js/logica/escena.js');
const { crearConversacion } = require('../js/logica/dialogo.js');
const datos = require('../js/datos/puzles.js');

const { farola } = puzles;
const zonaFarola = partida => verEscena(partida).zonas.filter(zona => zona.id === 'farola');

test('CA-3-01 el puzle a medias conserva el progreso al salir y Reiniciar lo borra', () => {
  const partida = crearPartida();
  farola.colocar(partida, 'grande', 'arriba-1');
  const cargada = restaurarPartida(JSON.parse(JSON.stringify(partida)));
  assert.deepStrictEqual(farola.huecosDe(cargada), { 'arriba-1': 'grande' });
  puzles.reiniciar(cargada, 1);
  assert.deepStrictEqual(farola.huecosDe(cargada), {});
});

test('CA-3-02 cada pista cuesta 1 engranaje y sin engranajes no se puede comprar', () => {
  const partida = crearPartida({ engranajes: 1 });
  assert.strictEqual(puzles.comprarPista(partida, 1), true);
  assert.strictEqual(partida.engranajes, 0);
  assert.strictEqual(puzles.comprarPista(partida, 1), false);
  assert.strictEqual(puzles.pistasCompradas(partida, 1), 1);
  puzles.reiniciar(partida, 1);
  assert.strictEqual(puzles.pistasCompradas(partida, 1), 1, 'Reiniciar no quita lo pagado');
  partida.engranajes = 9;
  puzles.comprarPista(partida, 1);
  puzles.comprarPista(partida, 1);
  assert.strictEqual(puzles.comprarPista(partida, 1), false, 'solo hay tres');
  assert.strictEqual(partida.engranajes, 7);
});

test('CA-3-03 con grande y pequeña arriba se resuelve', () => {
  const partida = crearPartida();
  farola.colocar(partida, 'grande', 'arriba-1');
  assert.strictEqual(farola.comprobar(partida), 'incompleto');
  farola.colocar(partida, 'pequena-1', 'arriba-2');
  assert.strictEqual(farola.comprobar(partida), 'resuelto');
  assert.deepStrictEqual(partida.puzlesResueltos, [1]);
});

test('CA-3-03 con tres abajo, chispazo y sigue sin resolver', () => {
  const partida = crearPartida();
  farola.colocar(partida, 'pequena-1', 'abajo-1');
  farola.colocar(partida, 'grande', 'abajo-2');
  farola.colocar(partida, 'pequena-2', 'abajo-3');
  assert.strictEqual(farola.comprobar(partida), 'chispazo');
  assert.deepStrictEqual(partida.puzlesResueltos, []);
});

test('cada hueco solo admite su tamaño y la pieza rota no encaja en ninguno', () => {
  const partida = crearPartida();
  assert.strictEqual(farola.colocar(partida, 'grande', 'arriba-2'), 'no-cabe');
  for (const hueco of Object.keys(farola.HUECOS)) assert.strictEqual(farola.colocar(partida, 'rota', hueco), 'rota');
  assert.deepStrictEqual(partida.progresoPuzles, {});
});

test('mover una pieza no la duplica y un guardado tocado se descarta', () => {
  const partida = crearPartida();
  farola.colocar(partida, 'pequena-1', 'abajo-1');
  farola.colocar(partida, 'pequena-1', 'abajo-3');
  assert.deepStrictEqual(farola.huecosDe(partida), { 'abajo-3': 'pequena-1' });
  partida.progresoPuzles[1] = { huecos: { 'arriba-1': 'rota', nada: 'grande' } };
  assert.deepStrictEqual(farola.huecosDe(partida), {});
});

test('una partida anterior sin progreso ni pistas de puzle carga completa', () => {
  const antigua = crearPartida({ engranajes: 2 });
  delete antigua.progresoPuzles;
  delete antigua.pistasCompradas;
  const cargada = restaurarPartida(antigua);
  assert.deepStrictEqual([cargada.progresoPuzles, cargada.pistasCompradas, cargada.engranajes], [{}, {}, 2]);
});

test('la farola abre el puzle 1 solo tras la explicación de Matías y deja de hacerlo al resolverlo', () => {
  const partida = crearPartida();
  assert.deepStrictEqual(zonaFarola(partida).map(zona => zona.comentario), ['PN-farola']);
  partida.conversacionesVistas = ['matias-1b'];
  assert.deepStrictEqual(zonaFarola(partida).map(zona => zona.puzle), [1]);
  partida.puzlesResueltos = [1];
  assert.deepStrictEqual(zonaFarola(partida).map(zona => zona.comentario), ['PN-farola-ok']);
  assert.match(verEscena(partida).fondo, /plaza-nueva-farola/);
});

test('con la farola encendida, enseñar el cartel a Matías da la lente', () => {
  const partida = crearPartida({ puzlesResueltos: [1], inventario: ['cartel-se-busca'], conversacionesVistas: ['matias-1'] });
  const conversacion = crearConversacion(partida, 'matias');
  conversacion.ensenar('cartel-se-busca').forEach(linea => conversacion.anotar(linea));
  assert.ok(partida.inventario.includes('lente'));
});

test('el puzle 1 tiene enunciado y tres pistas', () => {
  assert.ok(datos[1].enunciado);
  assert.strictEqual(datos[1].pistas.length, puzles.PISTAS_POR_PUZLE);
});
