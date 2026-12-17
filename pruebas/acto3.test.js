'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { crearPartida } = require('../js/logica/estado.js');
const { crearAlmacenMemoria, crearGuardado } = require('../js/logica/guardado.js');
const { verEscena, viajar, recoger } = require('../js/logica/escena.js');
const { crearConversacion, revelacionPendiente } = require('../js/logica/dialogo.js');
const { listarFichas, listarPistas } = require('../js/logica/cuaderno.js');
const puzles = require('../js/logica/puzles.js');
require('./estados/puzle7.js');
require('./estados/puzle8.js');

const { valvulas } = puzles;
const copia = nombre => structuredClone(Juego.estadosPrueba[nombre]);
const zonaDe = (partida, id) => verEscena(partida).zonas.find(zona => zona.id === id);
const temasDe = (partida, id) => crearConversacion(partida, id).opciones().map(opcion => opcion.id ?? opcion.tipo);
const SOLUCION = ['A', 'B', 'B', 'C', 'D', 'D'];

// Habla como la interfaz: entrada, lo que se haga, apuntes de cada línea y despedida.
function hablar(partida, id, hacer = () => []) {
  const conversacion = crearConversacion(partida, id);
  const lineas = [...conversacion.empezar(), ...hacer(conversacion)];
  lineas.forEach(linea => conversacion.anotar(linea));
  conversacion.terminar();
  return lineas;
}
const preguntar = (partida, id, tema) => hablar(partida, id, conversacion => conversacion.elegirTema(tema));
const enseñar = (partida, id, cosa) => hablar(partida, id, conversacion => conversacion.ensenar(cosa));

test('CA-5-01 bajar a los túneles con el puzle 7 resuelto empieza el Acto III y se guarda', () => {
  const almacen = crearAlmacenMemoria();
  const partida = { ...copia('puzle7'), pantalla: 'patio-leones', conversacionesVistas: ['transicion-acto2'] };
  viajar(partida, 'tuneles');
  assert.equal(partida.acto, 2);
  partida.puzlesResueltos.push(7);
  viajar(partida, 'patio-leones');
  viajar(partida, 'tuneles');
  crearGuardado(almacen).guardarPartida(partida);
  const cargada = crearGuardado(almacen).cargarPartida();
  assert.equal(cargada.acto, 3);
  assert.equal(puzles.transicionPendiente(cargada), true);
  puzles.verTransicion(cargada);
  assert.equal(puzles.transicionPendiente(cargada), false);
});

test('CA-5-02 enseñar La mentira del alcalde a Joaquín apunta su Testimonio', () => {
  const partida = copia('puzle8');
  enseñar(partida, 'joaquin', 'mentira-alcalde');
  assert.ok(partida.pistas.includes('testimonio-joaquin'));
  assert.ok(temasDe(partida, 'joaquin').includes('repites'));
  assert.ok(!temasDe(partida, 'joaquin').includes('joaquin-2'));
});

test('CA-5-03 con los cuatro manómetros correctos se despeja el vapor, con o sin Joaquín', () => {
  for (const conJoaquin of [false, true]) {
    const partida = copia('puzle8');
    if (conJoaquin) preguntar(partida, 'joaquin', 'joaquin-2');
    assert.deepEqual(valvulas.nivelesDe(partida), [0, 1, 1, 2]);
    assert.ok(!verEscena(partida).salidas.some(salida => salida.destino === 'sala-corazon'));
    const resultados = SOLUCION.map(valvula => valvulas.girar(partida, valvula));
    assert.equal(resultados.at(-1), 'resuelto');
    assert.deepEqual(valvulas.nivelesDe(partida), [1, 1, 1, 1]);
    assert.ok(verEscena(partida).salidas.some(salida => salida.destino === 'sala-corazon'));
    assert.match(verEscena(partida).fondo, /tuneles-abiertos/);
    assert.equal(zonaDe(partida, 'vapor'), undefined);
  }
});

test('tras las válvulas Joaquín aún da su testimonio, ya sin hablar de la válvula C', () => {
  const partida = copia('puzle8');
  SOLUCION.forEach(valvula => valvulas.girar(partida, valvula));
  hablar(partida, 'joaquin');
  const lineas = preguntar(partida, 'joaquin', 'joaquin-2');
  assert.ok(partida.pistas.includes('testimonio-joaquin'));
  assert.ok(!lineas.some(linea => linea.texto.includes('válvula C')));
});

test('CA-5-11 desde un Acto III sin ninguna de las tres pruebas se consiguen las tres', () => {
  const base = copia('puzle8');
  const partida = {
    ...base,
    pantalla: 'plaza-nueva',
    inventario: base.inventario.filter(objeto => !['periodico', 'lente', 'cartel-se-busca'].includes(objeto)),
    pistas: base.pistas.filter(pista => !['mentira-alcalde', 'orden-presion-maxima'].includes(pista)),
    conversacionesVistas: base.conversacionesVistas.filter(id => !['rosario-mentira', 'matias-lente', 'quique-2'].includes(id)),
    puzlesResueltos: base.puzlesResueltos.filter(puzle => puzle !== 3),
  };
  // Solo se puede hablar con quien está en la pantalla.
  const charlar = (id, tema) => {
    assert.ok(verEscena(partida).figuras.some(figura => figura.id === id), `${id} no está en ${partida.pantalla}`);
    preguntar(partida, id, tema);
  };
  charlar('rosario', 'rosario-mentira');
  charlar('matias', 'matias-lente');
  viajar(partida, 'taller-aurelio');
  charlar('quique', 'quique-2');
  assert.equal(zonaDe(partida, 'reloj').puzle, 3);
  puzles.reloj.poner(partida, 10, 0);
  assert.equal(puzles.reloj.comprobar(partida), 'resuelto');
  viajar(partida, 'tuneles');
  charlar('joaquin', 'joaquin-2');
  for (const prueba of ['mentira-alcalde', 'orden-presion-maxima', 'testimonio-joaquin']) {
    assert.ok(partida.pistas.includes(prueba), prueba);
  }
});

test('en el Acto III, sin periódico, enseñar las horas a Rosario también vale', () => {
  const partida = crearPartida({ acto: 3, pistas: ['horas-fallos'] });
  enseñar(partida, 'rosario', 'horas-fallos');
  assert.ok(partida.pistas.includes('mentira-alcalde'));
});

test('CA-5-12 en el Acto II sin lente ni cartel, Matías la da y se abre el cajón', () => {
  const base = copia('puzle7');
  const partida = {
    ...base,
    pantalla: 'plaza-nueva',
    acto: 2,
    inventario: ['diario-aurelio'],
    conversacionesVistas: [],
    puzlesResueltos: [1, 2, 4, 5],
  };
  assert.ok(temasDe(partida, 'matias').includes('matias-lente'));
  const lineas = preguntar(partida, 'matias', 'matias-lente');
  assert.ok(!lineas.some(linea => linea.texto.includes('papelucho')));
  assert.ok(partida.inventario.includes('lente'));
  assert.ok(!temasDe(partida, 'matias').includes('matias-lente'));
  viajar(partida, 'taller-aurelio');
  enseñar(partida, 'quique', 'diario-aurelio');
  assert.equal(zonaDe(partida, 'reloj').puzle, 3);
});

test('CA-5-14 al resolver el puzle 3 Candela lee la orden y queda en el cuaderno como Prueba', () => {
  const partida = copia('puzle8');
  partida.pistas = partida.pistas.filter(pista => pista !== 'orden-presion-maxima');
  puzles.reloj.poner(partida, 10, 0);
  assert.equal(puzles.reloj.comprobar(partida), 'resuelto');
  const { alResolver } = Juego.datos.puzles[3];
  assert.equal(alResolver.expresion, 'sorprendida');
  assert.match(alResolver.texto, /^\(¡Un doble fondo!.*Don Leandro\.\)$/);
  assert.ok(listarPistas(partida).some(pista => pista.nombre === 'Orden de presión máxima' && pista.prueba));
});

test('la revelación no tiene despedida hasta oír los tres temas y tacha la ficha de Aurelio', () => {
  const partida = { ...copia('puzle8'), pantalla: 'sala-corazon' };
  assert.equal(revelacionPendiente(partida), true);
  const conversacion = crearConversacion(partida, 'aurelio');
  conversacion.empezar();
  for (const tema of ['aurelio-1a', 'revelacion', 'aurelio-1c']) {
    assert.ok(!conversacion.opciones().some(opcion => opcion.tipo === 'adios'), tema);
    assert.equal(conversacion.completar(), false);
    conversacion.elegirTema(tema);
  }
  assert.equal(conversacion.completar(), true);
  conversacion.terminar();
  assert.equal(revelacionPendiente(partida), false);
  const ficha = listarFichas(partida).find(({ id }) => id === 'aurelio');
  assert.equal(ficha.cambios[0].tachado, 'Dicen que ha apagado la ciudad.');
  assert.equal(ficha.cambios.length, 2);
});

test('el engranaje 7 se recoge en los túneles una sola vez', () => {
  const partida = copia('puzle8');
  assert.equal(recoger(partida, zonaDe(partida, 'engranaje')), true);
  assert.equal(zonaDe(partida, 'engranaje'), undefined);
});
