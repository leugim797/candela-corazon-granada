'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { crearPartida, restaurarPartida } = require('../js/logica/estado.js');
const { crearAlmacenMemoria, crearGuardado } = require('../js/logica/guardado.js');
const { crearConversacion } = require('../js/logica/dialogo.js');
const { listarPistas, mirarPista, horasApuntadas, listarFichas, verMapa, puedeViajar } =
  require('../js/logica/cuaderno.js');

const lugaresDe = mapa => mapa.chinchetas.map(chincheta => chincheta.id);

test('CA-2-06 una pista nueva sale como "Nueva" hasta que se mira, también tras recargar', () => {
  const guardado = crearGuardado(crearAlmacenMemoria());
  const partida = crearPartida({ pistas: ['horas-fallos', 'mentira-alcalde'] });
  assert.deepEqual(listarPistas(partida).map(pista => pista.nueva), [true, true]);
  assert.equal(mirarPista(partida, 'mentira-alcalde'), true);
  assert.equal(mirarPista(partida, 'mentira-alcalde'), false);
  guardado.guardarPartida(partida);
  assert.deepEqual(listarPistas(guardado.cargarPartida()).map(pista => pista.nueva), [true, false]);
});

test('CA-2-07 en el Acto I solo se viaja a lo visitado, la Alhambra sale cerrada y no hay subsuelo', () => {
  const partida = crearPartida({ lugaresVisitados: ['plaza-nueva', 'carrera-darro', 'puerta-justicia'] });
  const mapa = verMapa(partida);
  assert.deepEqual(lugaresDe(mapa), ['plaza-nueva', 'carrera-darro', 'puerta-justicia', 'patio-leones', 'torre-vela']);
  assert.deepEqual(mapa.chinchetas.filter(chincheta => chincheta.cerrado).map(chincheta => chincheta.id),
    ['patio-leones', 'torre-vela']);
  assert.equal(mapa.fondo, 'assets/interfaz/mapa.webp');
  assert.equal(puedeViajar(partida, 'puerta-justicia'), true);
  for (const destino of ['patio-leones', 'torre-vela', 'taller-aurelio', 'tuneles', 'plaza-nueva']) {
    assert.equal(puedeViajar(partida, destino), false, destino);
  }
});

test('el subsuelo aparece al abrir la escalera (puzle 7)', () => {
  const partida = crearPartida({ acto: 2, puzlesResueltos: [7], lugaresVisitados: ['plaza-nueva', 'tuneles'] });
  assert.equal(verMapa(partida).fondo, 'assets/interfaz/mapa-subsuelo.webp');
  assert.equal(puedeViajar(partida, 'tuneles'), true);
});

test('F21 marca lo que tiene algo nuevo y la opción la quita', () => {
  const partida = crearPartida({ pantalla: 'carrera-darro', lugaresVisitados: ['plaza-nueva', 'carrera-darro'] });
  const plaza = marcas => verMapa(partida, marcas).chinchetas.find(chincheta => chincheta.id === 'plaza-nueva');
  assert.equal(plaza(true).nuevo, true);
  assert.equal(plaza(false).nuevo, false);
});

test('las horas se suman por fuente y la corregida pisa la del periódico', () => {
  const { lugares } = horasApuntadas(crearPartida({ pistas: ['horas-periodico', 'horas-carrera-corregida'] }));
  assert.equal(Object.fromEntries(lugares)['Carrera del Darro'], '22:00');
  assert.equal(lugares.length, 3);
});

test('F30 las fichas salen en orden y la nota cambia tachando la frase', () => {
  const partida = crearPartida({ personajes: { rosario: true, matias: true } });
  assert.deepEqual(listarFichas(partida).map(ficha => ficha.id), ['candela', 'aurelio', 'rosario', 'matias']);
  assert.deepEqual(listarFichas(partida)[2].cambios, [{ texto: 'Mezcla verdades con rumores.' }]);
  partida.pistas.push('mentira-alcalde');
  assert.deepEqual(listarFichas(partida)[2].cambios,
    [{ tachado: 'Mezcla verdades con rumores.', texto: 'Cuando importa, dice la verdad. Y con hora exacta.' }]);
});

test('las notas se guardan y una partida anterior carga completa', () => {
  const guardado = crearGuardado(crearAlmacenMemoria());
  guardado.guardarPartida(crearPartida({ notas: 'La campana dio las diez.' }));
  assert.equal(guardado.cargarPartida().notas, 'La campana dio las diez.');
  const anterior = crearPartida({ pistas: ['mentira-alcalde'] });
  delete anterior.pistasVistas;
  delete anterior.notas;
  const cargada = restaurarPartida(anterior);
  assert.deepEqual([cargada.pistasVistas, cargada.notas, cargada.pistas], [[], '', ['mentira-alcalde']]);
});

test('lo apuntado se conserva al recargar a mitad de un diálogo, sin duplicarse', () => {
  const guardado = crearGuardado(crearAlmacenMemoria());
  const linea = { da: { pistas: ['horas-fallos'], inventario: ['lente'] } };
  let partida = crearPartida();
  for (let recarga = 0; recarga < 2; recarga += 1) {
    const conversacion = crearConversacion(partida, 'matias');
    conversacion.anotar(linea);
    conversacion.conocer();
    guardado.guardarPartida(partida);
    partida = guardado.cargarPartida();
  }
  assert.deepEqual([partida.pistas, partida.inventario, partida.personajes], [['horas-fallos'], ['lente'], { matias: true }]);
});
