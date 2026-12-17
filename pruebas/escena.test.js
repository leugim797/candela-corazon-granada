'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { escenas, comentarios } = require('../js/datos/escenas.js');
const { crearPartida } = require('../js/logica/estado.js');
const { verEscena, viajar, recoger, comentarioDe } = require('../js/logica/escena.js');
const { CLAVE_PARTIDA, crearAlmacenMemoria, crearGuardado } = require('../js/logica/guardado.js');

// Sin quitar repetidos: dos zonas iguales activas a la vez son un error.
const ids = lista => lista.map(elemento => elemento.id).sort();
const zonaDe = (partida, id) => verEscena(partida).zonas.find(zona => zona.id === id);

test('CA-2-01 Plaza Nueva en el Acto I tiene las zonas y figuras del documento y ninguna de otro acto', () => {
  const escena = verEscena(crearPartida());
  assert.deepEqual(ids(escena.figuras), ['leandro', 'matias', 'rosario']);
  assert.equal(escena.gentio.id, 'gentio');
  assert.deepEqual(ids(escena.zonas), ['cartel', 'engranaje', 'farola', 'fuente', 'reloj']);
  assert.deepEqual(escena.salidas.map(salida => salida.destino), ['puerta-justicia', 'carrera-darro']);
});

test('CA-2-01 en los Actos II y III cambian las figuras y las zonas de Plaza Nueva', () => {
  const actoDos = verEscena(crearPartida({ acto: 2 }));
  assert.deepEqual(ids(actoDos.figuras), ['matias', 'rosario']);
  assert.equal(actoDos.gentio, null);
  assert.deepEqual(ids(actoDos.zonas), ['engranaje', 'farola', 'fuente', 'reloj', 'tablon', 'tarima']);
  assert.deepEqual(ids(verEscena(crearPartida({ acto: 3 })).figuras), ['matias', 'rosario']);
});

test('CA-2-02 el cartel y el engranaje recogidos no reaparecen al recargar y continuar', () => {
  const almacen = crearAlmacenMemoria();
  const partida = crearPartida();
  assert.equal(recoger(partida, zonaDe(partida, 'cartel')), true);
  const engranaje = zonaDe(partida, 'engranaje');
  assert.equal(recoger(partida, engranaje), true);
  assert.equal(recoger(partida, engranaje), false);
  crearGuardado(almacen).guardarPartida(partida);

  const continuada = crearGuardado(almacen).cargarPartida();
  assert.equal(zonaDe(continuada, 'cartel'), undefined);
  assert.equal(zonaDe(continuada, 'engranaje'), undefined);
  assert.equal(zonaDe(continuada, 'tablon').comentario, 'PN-tablon');
  assert.deepEqual(continuada.inventario, ['cartel-se-busca']);
  assert.equal(continuada.engranajes, 1);
});

test('CA-2-02 una partida anterior a la exploración carga completa', () => {
  const almacen = crearAlmacenMemoria();
  const anterior = crearPartida({ pantalla: 'carrera-darro', inventario: ['cartel-se-busca'], engranajes: 2,
    engranajesRecogidos: [1, 2], puzlesResueltos: [1] });
  for (const campo of ['lugaresVisitados', 'conversacionesVistas', 'engranajesRecogidos']) delete anterior[campo];
  almacen.setItem(CLAVE_PARTIDA, JSON.stringify(anterior));

  const cargada = crearGuardado(almacen).cargarPartida();
  assert.deepEqual(cargada, { ...crearPartida(), ...anterior });
  assert.ok(zonaDe({ ...cargada, pantalla: 'plaza-nueva' }, 'engranaje'));
});

test('las condiciones de puzles cambian fondo, comentario y salidas', () => {
  assert.equal(zonaDe(crearPartida({ puzlesResueltos: [1] }), 'farola').comentario, 'PN-farola-ok');
  const puerta = verEscena(crearPartida({ pantalla: 'puerta-justicia' }));
  assert.deepEqual(puerta.salidas.map(salida => salida.destino), ['plaza-nueva']);
  const abierta = verEscena(crearPartida({ pantalla: 'puerta-justicia', acto: 2 }));
  assert.match(abierta.fondo, /abierta/);
  assert.equal(abierta.salidas.length, 3);
  assert.equal(verEscena(crearPartida({ pantalla: 'patio-leones', acto: 2 })).salidas.length, 1);
});

test('viajar apunta el lugar visitado una sola vez', () => {
  const partida = crearPartida();
  viajar(partida, 'carrera-darro');
  viajar(partida, 'plaza-nueva');
  assert.equal(partida.pantalla, 'plaza-nueva');
  assert.deepEqual(partida.lugaresVisitados, ['plaza-nueva', 'carrera-darro']);
});

test('el segundo texto de una zona sale al volver a pulsarla', () => {
  assert.equal(comentarioDe('PN-fuente', 0), comentarios['PN-fuente'][0]);
  assert.equal(comentarioDe('PN-fuente', 1), comentarios['PN-fuente'][1]);
  assert.equal(comentarioDe('PN-fuente', 5), comentarios['PN-fuente'][1]);
});

test('los comentarios son literales del guion y toda zona y salida apunta a algo que existe', () => {
  const guion = fs.readFileSync(path.join(__dirname, '..', 'GUION-DIALOGOS.md'), 'utf8');
  for (const [id, textos] of Object.entries(comentarios)) {
    for (const { texto } of textos) assert.ok(guion.includes(`*${texto}*`), id);
  }
  for (const escena of Object.values(escenas)) {
    for (const zona of escena.zonas ?? []) assert.ok(!zona.comentario || comentarios[zona.comentario], zona.id);
    for (const salida of escena.salidas) assert.ok(escenas[salida.destino], salida.destino);
  }
});
