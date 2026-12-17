'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { crearPartida } = require('../js/logica/estado.js');
const { crearAlmacenMemoria, crearGuardado } = require('../js/logica/guardado.js');
const { verEscena, recoger } = require('../js/logica/escena.js');
const { crearConversacion } = require('../js/logica/dialogo.js');
const { listarFichas, listarPistas, verMapa, puedeViajar } = require('../js/logica/cuaderno.js');
const puzles = require('../js/logica/puzles.js');
require('./estados/acto2.js');

const estadoActo2 = () => structuredClone(Juego.estadosPrueba['acto2']);
const zonaDe = (partida, id) => verEscena(partida).zonas.find(zona => zona.id === id);

// Habla como la interfaz: entrada, apuntes de cada línea y despedida.
function hablar(partida, id, tema) {
  const conversacion = crearConversacion(partida, id);
  const lineas = conversacion.empezar();
  if (tema) lineas.push(...conversacion.elegirTema(tema));
  lineas.forEach(linea => conversacion.anotar(linea));
  conversacion.terminar();
  return lineas;
}

test('CA-4-01 tras el puzle 5 la transición queda pendiente hasta verla y se guarda el acto', () => {
  const almacen = crearAlmacenMemoria();
  const partida = crearPartida({ pantalla: 'puerta-justicia' });
  assert.equal(puzles.transicionPendiente(partida), false);
  puzles.abrirAlhambra(partida);
  crearGuardado(almacen).guardarPartida(partida);
  const cargada = crearGuardado(almacen).cargarPartida();
  assert.equal(cargada.acto, 2);
  assert.equal(puzles.transicionPendiente(cargada), true);
  puzles.verTransicion(cargada);
  crearGuardado(almacen).guardarPartida(cargada);
  assert.equal(puzles.transicionPendiente(crearGuardado(almacen).cargarPartida()), false);
  assert.equal(puzles.transicionPendiente(estadoActo2()), true);
});

test('CA-4-02 en el Acto II Plaza Nueva no tiene cartel, ni Leandro, ni gentío', () => {
  const escena = verEscena({ ...estadoActo2(), pantalla: 'plaza-nueva' });
  assert.equal(escena.gentio, null);
  assert.ok(!escena.figuras.some(figura => figura.id === 'leandro'));
  assert.ok(!escena.zonas.some(zona => zona.id === 'cartel'));
  assert.ok(escena.zonas.some(zona => zona.id === 'tarima'));
});

test('CA-4-03 mirar el relieve de la Torre de la Vela apunta «Relieve de la Vela» una sola vez', () => {
  const partida = { ...estadoActo2(), pantalla: 'torre-vela' };
  assert.equal(recoger(partida, zonaDe(partida, 'relieve')), true);
  assert.equal(recoger(partida, zonaDe(partida, 'relieve')), false);
  assert.ok(listarPistas(partida).some(pista => pista.nombre === 'Relieve de la Vela'));
});

test('CA-4-09 en el Acto II se puede viajar a la Torre y al Patio sin haberlos visitado', () => {
  const partida = estadoActo2();
  const ids = verMapa(partida).chinchetas.map(chincheta => chincheta.id);
  for (const destino of ['torre-vela', 'patio-leones']) {
    assert.ok(ids.includes(destino), destino);
    assert.equal(puedeViajar(partida, destino), true, destino);
  }
});

test('CA-4-11 el dibujo del mosaico se consigue tras verlo y tacha «Solo ve postales»', () => {
  const partida = estadoActo2();
  const temas = () => crearConversacion(partida, 'whitfield').opciones().map(opcion => opcion.id);
  assert.ok(!temas().includes('whitfield-mosaico'));
  recoger(partida, zonaDe(partida, 'mosaico'));
  assert.ok(temas().includes('whitfield-mosaico'));
  hablar(partida, 'whitfield', 'whitfield-mosaico');
  assert.ok(partida.pistas.includes('dibujo-mosaico'));
  const ficha = listarFichas(partida).find(({ id }) => id === 'whitfield');
  assert.deepEqual(ficha.cambios, [{ tachado: 'Solo ve postales.', texto: 'Ve postales… pero dibuja de maravilla.' }]);
});

test('en el Acto II cada personaje dice su entrada y Remedios ofrece sus temas', () => {
  const partida = estadoActo2();
  for (const id of ['matias', 'rosario', 'quique', 'whitfield', 'remedios']) assert.ok(hablar(partida, id).length, id);
  const opciones = crearConversacion(partida, 'remedios').opciones().map(opcion => opcion.id ?? opcion.tipo);
  assert.deepEqual(opciones, ['remedios-2a', 'remedios-2b', 'ensenar', 'adios']);
});
