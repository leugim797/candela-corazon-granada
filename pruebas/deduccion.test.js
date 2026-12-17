// Tanda 5B: la acusación y el puzle 9.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { crearPartida } = require('../js/logica/estado.js');
const { crearAlmacenMemoria, crearGuardado } = require('../js/logica/guardado.js');
const { verEscena, viajar } = require('../js/logica/escena.js');
const { crearConversacion, revelacionPendiente } = require('../js/logica/dialogo.js');
const { listarFichas } = require('../js/logica/cuaderno.js');
const { crearAcusacion, corazonPendiente } = require('../js/logica/acusacion.js');
const puzles = require('../js/logica/puzles.js');
require('./estados/deduccion-sin-pruebas.js');
require('./estados/deduccion-con-pruebas.js');

const { corazon } = puzles;
const copia = nombre => structuredClone(Juego.estadosPrueba[nombre]);
const PRUEBAS = ['mentira-alcalde', 'orden-presion-maxima', 'testimonio-joaquin'];
// La partida ya con la revelación hecha.
const trasRevelacion = nombre => {
  const partida = copia(nombre);
  partida.conversacionesVistas.push('revelacion-terminada');
  return partida;
};
const recargar = partida => {
  const almacen = crearAlmacenMemoria();
  crearGuardado(almacen).guardarPartida(partida);
  return crearGuardado(almacen).cargarPartida();
};

test('CA-5-04 fallar tres veces quita los tres engranajes y lleva a la derrota', () => {
  const partida = trasRevelacion('deduccion-con-pruebas');
  const acusacion = crearAcusacion(partida);
  assert.equal(acusacion.presentar('llave-inglesa').resultado, 'fallo');
  assert.equal(acusacion.presentar('diario-aurelio').resultado, 'fallo');
  const { resultado, lineas } = acusacion.presentar('testimonio-joaquin');
  assert.equal(resultado, 'perdida');
  assert.equal(partida.credibilidad, 0);
  assert.match(lineas.at(-2).texto, /^Se acabó la función/);
  assert.match(lineas.at(-1).texto, /la caldera va a/);
  assert.ok(!partida.conversacionesVistas.includes('acusacion-ganada'));
  // No se atasca: se puede volver a empezar con la credibilidad entera.
  assert.ok(crearConversacion(partida, 'aurelio').opciones().some(opcion => opcion.tipo === 'acusar'));
  crearAcusacion(partida);
  assert.equal(partida.credibilidad, 3);
});

test('CA-5-05 la prueba que falta sale como hueco y cualquier otra que se presente falla', () => {
  const partida = trasRevelacion('deduccion-sin-pruebas');
  const acusacion = crearAcusacion(partida);
  const lista = acusacion.pruebas();
  assert.deepEqual(lista.filter(prueba => prueba.falta).map(prueba => prueba.id), PRUEBAS);
  assert.ok(lista.some(prueba => prueba.id === 'llave-inglesa' && prueba.nombre === 'Llave inglesa de Aurelio'));
  assert.equal(acusacion.presentar('mentira-alcalde').resultado, 'fallo');
  assert.equal(acusacion.presentar('cartel-se-busca').resultado, 'fallo');
  assert.equal(acusacion.momento().numero, 1);
  assert.equal(acusacion.presentar('lente').resultado, 'perdida');
});

test('CA-5-11 un Acto III sin pruebas, consiguiéndolas, gana la acusación', () => {
  const partida = trasRevelacion('deduccion-sin-pruebas');
  assert.ok(crearAcusacion(partida).pruebas().some(prueba => prueba.falta));
  // Cómo se consigue cada una ya lo cubre la prueba de la tanda A.
  partida.pistas.push(...PRUEBAS);
  const acusacion = crearAcusacion(partida);
  assert.equal(acusacion.presentar('mentira-alcalde').resultado, 'acierto');
  assert.equal(acusacion.presentar('mentira-alcalde').resultado, 'fallo');
  assert.equal(acusacion.presentar('orden-presion-maxima').resultado, 'acierto');
  assert.equal(acusacion.presentar('testimonio-joaquin').resultado, 'ganada');
  const cargada = recargar(partida);
  assert.ok(cargada.conversacionesVistas.includes('acusacion-ganada'));
  const leandro = listarFichas({ ...cargada, personajes: { leandro: true } }).find(ficha => ficha.id === 'leandro');
  assert.equal(leandro.quien.tachado, 'El alcalde.');
  assert.ok(!crearConversacion(cargada, 'aurelio').opciones().some(opcion => opcion.tipo === 'acusar'));
});

test('al recargar a mitad de la acusación, Aurelio la ofrece y empieza de nuevo con 3 engranajes', () => {
  const partida = copia('deduccion-con-pruebas');
  assert.equal(revelacionPendiente(partida), true);
  assert.ok(!crearConversacion(partida, 'aurelio').opciones().some(opcion => opcion.tipo === 'acusar'));
  partida.conversacionesVistas.push('revelacion-terminada');
  const acusacion = crearAcusacion(partida);
  acusacion.presentar('mentira-alcalde');
  acusacion.presentar('llave-inglesa');
  const cargada = recargar(partida);
  const conversacion = crearConversacion(cargada, 'aurelio');
  const opciones = conversacion.opciones();
  assert.equal(opciones.find(opcion => opcion.tipo === 'acusar').texto, '«Estoy lista. Que venga el alcalde.»');
  assert.equal(opciones.at(-1).texto, '«Todavía no.»');
  assert.equal(conversacion.aceptarAcusacion()[0].texto, 'Esa es mi aprendiza.');
  assert.equal(conversacion.despedida()[0].texto, 'Ve con cuidado, niña.');
  assert.equal(crearAcusacion(cargada).momento().numero, 1);
  assert.equal(cargada.credibilidad, 3);
});

test('ganada la acusación, el puzle 9 queda pendiente en la Sala y se abre desde el Corazón', () => {
  const partida = trasRevelacion('deduccion-con-pruebas');
  const zona = () => verEscena(partida).zonas.find(({ id }) => id === 'corazon');
  assert.equal(corazonPendiente(partida), false);
  assert.equal(zona().comentario, 'SC-corazon');
  partida.conversacionesVistas.push('acusacion-ganada');
  assert.equal(corazonPendiente(recargar(partida)), true);
  assert.equal(zona().puzle, 9);
  viajar(partida, 'tuneles');
  assert.equal(corazonPendiente(partida), false);
  viajar(partida, 'sala-corazon');
  partida.puzlesResueltos.push(9);
  assert.equal(corazonPendiente(partida), false);
  assert.equal(zona(), undefined);
});

test('CA-5-07 el puzle 9 se resuelve con Carrera del Darro, XI y la mano', () => {
  const partida = crearPartida();
  const girar = (anillo, veces) => { for (let vez = 0; vez < veces; vez += 1) corazon.girar(partida, anillo); };
  assert.deepEqual(corazon.piezasArriba(partida), ['plaza-nueva', 'VI', 'estrella']);
  assert.equal(corazon.comprobar(partida), 'exterior');
  girar(0, 7);
  assert.equal(corazon.comprobar(partida), 'central');
  girar(1, 7);
  assert.equal(corazon.comprobar(partida), 'interior');
  girar(2, 3);
  assert.deepEqual(corazon.piezasArriba(recargar(partida)), ['carrera-darro', 'XI', 'mano']);
  assert.equal(corazon.comprobar(partida), 'resuelto');
  assert.ok(partida.puzlesResueltos.includes(9));
  assert.equal(Juego.datos.puzles[9].alResolver.quien, 'aurelio');
  puzles.reiniciar(partida, 9);
  assert.deepEqual(corazon.piezasArriba(partida), ['plaza-nueva', 'VI', 'estrella']);
});
