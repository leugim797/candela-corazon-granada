'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { personajes, gentio } = require('../js/datos/dialogos.js');
const { comentarios } = require('../js/datos/escenas.js');
const { crearPartida } = require('../js/logica/estado.js');
const { verEscena } = require('../js/logica/escena.js');
const { crearConversacion, rutaRetrato, paginar } = require('../js/logica/dialogo.js');
const { crearAlmacenMemoria, crearGuardado } = require('../js/logica/guardado.js');

const raiz = path.join(__dirname, '..');
const guion = fs.readFileSync(path.join(raiz, 'GUION-DIALOGOS.md'), 'utf8');

const idsOpciones = conversacion => conversacion.opciones().map(opcion => opcion.id ?? opcion.tipo);
const decirTodo = (conversacion, lineas) => lineas.forEach(linea => conversacion.anotar(linea));

// Todas las líneas habladas de los datos.
function todasLasLineas() {
  const deUno = personaje => [
    ...personaje.entradas, ...personaje.temas, personaje.repites, ...Object.values(personaje.ensenar).flat(),
  ].flatMap(bloque => bloque.lineas)
    .concat(personaje.generica, personaje.yaEnsenado, ...Object.values(personaje.repaso));
  return [...Object.values(personajes).flatMap(deUno), ...gentio];
}

test('CA-2-05 cada línea, con su personaje y expresión, y cada opción están tal cual en el guion', () => {
  const nombres = { candela: 'Candela', matias: 'Matías', rosario: 'Rosario', leandro: 'Leandro', quique: 'Quique',
    whitfield: 'Whitfield', remedios: 'Remedios', joaquin: 'Joaquín', aurelio: 'Aurelio' };
  for (const { quien, expresion, texto } of todasLasLineas()) {
    const escrito = texto.startsWith('(') ? `*${texto}*` : `«${texto}»`;
    const esperado = `**${nombres[quien]}** · *${expresion}* — ${escrito}`;
    assert.ok(guion.includes(esperado), `no está en el guion: ${esperado}`);
  }
  for (const personaje of Object.values(personajes)) {
    for (const texto of [...personaje.temas.map(tema => tema.texto), personaje.adios]) {
      assert.ok(guion.includes(texto), `opción que no está en el guion: ${texto}`);
    }
  }
});

test('CA-2-05 cada línea tiene su retrato', () => {
  for (const { quien, expresion } of [...todasLasLineas(), ...Object.values(comentarios).flat().map(
    comentario => ({ quien: 'candela', ...comentario }))]) {
    assert.ok(fs.existsSync(path.join(raiz, rutaRetrato(quien, expresion))), rutaRetrato(quien, expresion));
  }
});

test('el comentario del cartel es PN-cartel, igual que en el guion', () => {
  const [{ texto }] = comentarios['PN-cartel'];
  assert.ok(guion.includes(`**PN-cartel** — **Candela** · *Preocupada* — *${texto}*`));
});

test('CA-2-03 la opción con lupa no aparece sin el periódico; con él, sí', () => {
  assert.ok(!idsOpciones(crearConversacion(crearPartida(), 'rosario')).includes('rosario-mentira'));
  const conPeriodico = crearPartida({ inventario: ['periodico'] });
  const opcion = crearConversacion(conPeriodico, 'rosario').opciones().find(({ id }) => id === 'rosario-mentira');
  assert.equal(opcion.lupa, true);
});

test('CA-2-03 las lupas de Leandro salen con haber oído a Rosario o la reacción de Matías', () => {
  const opciones = vistas => idsOpciones(crearConversacion(crearPartida({ conversacionesVistas: vistas }), 'leandro'));
  assert.ok(!opciones([]).includes('leandro-1c') && !opciones([]).includes('leandro-1d'));
  assert.ok(opciones(['rosario-1a']).includes('leandro-1c'));
  assert.ok(opciones(['matias-mentira']).includes('leandro-1d'));
});

test('CA-2-04 quien ya lo ha dicho todo da frases cortas sin repetir seguidas', () => {
  const partida = crearPartida({ conversacionesVistas: ['matias-1', 'matias-1a', 'matias-1b', 'matias-1c'] });
  const ultimas = new Map();
  let anterior;
  for (let vez = 0; vez < 30; vez += 1) {
    const lineas = crearConversacion(partida, 'matias', ultimas).empezar();
    assert.equal(lineas.length, 1);
    assert.ok(personajes.matias.repaso[1].includes(lineas[0]));
    assert.notEqual(lineas[0], anterior);
    anterior = lineas[0];
  }
});

test('CA-2-09 Leandro, la primera vez, da el discurso y ofrece sus opciones', () => {
  const conversacion = crearConversacion(crearPartida(), 'leandro');
  const lineas = conversacion.empezar();
  assert.equal(lineas.length, 4);
  assert.match(lineas[0].texto, /^¡Granadinos!/);
  assert.deepEqual(idsOpciones(conversacion), ['leandro-1a', 'leandro-1b', 'repites', 'adios']);
});

test('"¿Me lo repites?" resume solo lo oído', () => {
  const conversacion = crearConversacion(crearPartida(), 'matias');
  conversacion.empezar();
  assert.ok(!idsOpciones(conversacion).includes('repites'));
  conversacion.elegirTema('matias-1b');
  const textos = conversacion.repetir().map(linea => linea.texto);
  assert.equal(textos.length, 2);
  assert.match(textos[1], /^Las farolas/);
});

test('preguntar a Matías qué pasó anoche apunta sus horas', () => {
  const partida = crearPartida();
  const conversacion = crearConversacion(partida, 'matias');
  conversacion.empezar();
  decirTodo(conversacion, conversacion.elegirTema('matias-1a'));
  assert.deepEqual(partida.pistas, ['horas-fallos', 'horas-matias']);
});

test('la mentira de Rosario corrige la hora de la Carrera y apunta la prueba', () => {
  const partida = crearPartida({ inventario: ['periodico'] });
  const conversacion = crearConversacion(partida, 'rosario');
  conversacion.empezar();
  decirTodo(conversacion, conversacion.elegirTema('rosario-mentira'));
  assert.deepEqual(partida.pistas, ['horas-fallos', 'horas-carrera-corregida', 'mentira-alcalde']);
});

test('enseñar a Rosario el periódico o las horas saca la mentira solo si se tiene el periódico', () => {
  const enseñar = (cambios, cosa) => crearConversacion(crearPartida(cambios), 'rosario').ensenar(cosa);
  assert.deepEqual(enseñar({ pistas: ['horas-fallos'] }, 'horas-fallos'), personajes.rosario.generica);
  for (const cosa of ['periodico', 'horas-fallos']) {
    const lineas = enseñar({ inventario: ['periodico'], pistas: ['horas-fallos'] }, cosa);
    assert.match(lineas[0].texto, /^¿A las once\?/);
  }
});

test('la despedida sale en todas las páginas de respuestas, con cinco más como mucho', () => {
  const opciones = total => Array.from({ length: total }, (_, indice) => indice + 1);
  assert.deepEqual(paginar(opciones(6)), [[1, 2, 3, 4, 5, 6]]);
  assert.deepEqual(paginar(opciones(7)), [[1, 2, 3, 4, 5, 7], [6, 7]]);
  assert.deepEqual(paginar(opciones(12)), [[1, 2, 3, 4, 5, 12], [6, 7, 8, 9, 10, 12], [11, 12]]);
});

test('enseñar dos veces algo sin reacción propia da la línea de ya enseñado, guardada solo al terminar', () => {
  const partida = crearPartida({ inventario: ['lente', 'llave-inglesa'] });
  const conversacion = crearConversacion(partida, 'leandro');
  assert.deepEqual(conversacion.ensenar('lente'), personajes.leandro.generica);
  assert.deepEqual(conversacion.ensenar('lente'), personajes.leandro.yaEnsenado);
  assert.deepEqual(conversacion.ensenar('llave-inglesa'), conversacion.ensenar('llave-inglesa'));

  assert.deepEqual(crearConversacion(partida, 'leandro').ensenar('lente'), personajes.leandro.generica);
  conversacion.terminar();
  assert.deepEqual(crearConversacion(partida, 'leandro').ensenar('lente'), personajes.leandro.yaEnsenado);
  assert.deepEqual(crearConversacion(partida, 'matias').ensenar('lente'), personajes.matias.generica);
});

test('una partida anterior a "Ya enseñado" carga completa y empieza sin nada enseñado', () => {
  const almacen = crearAlmacenMemoria();
  almacen.setItem('candela.partida', JSON.stringify({ inventario: ['lente'], conversacionesVistas: ['matias-1'] }));
  const partida = crearGuardado(almacen).cargarPartida();
  assert.deepEqual(partida.conversacionesVistas, ['matias-1']);
  assert.deepEqual(crearConversacion(partida, 'matias').ensenar('lente'), personajes.matias.generica);
});

test('enseñar el cartel a Matías da la lente solo con la farola arreglada y una sola vez', () => {
  const sinFarola = crearPartida({ inventario: ['cartel-se-busca'] });
  const aOscuras = crearConversacion(sinFarola, 'matias');
  decirTodo(aOscuras, aOscuras.ensenar('cartel-se-busca'));
  assert.ok(!sinFarola.inventario.includes('lente'));

  const partida = crearPartida({ inventario: ['cartel-se-busca'], puzlesResueltos: [1] });
  const conversacion = crearConversacion(partida, 'matias');
  decirTodo(conversacion, conversacion.ensenar('cartel-se-busca'));
  decirTodo(conversacion, conversacion.ensenar('cartel-se-busca'));
  assert.deepEqual(partida.inventario, ['cartel-se-busca', 'lente']);
});

test('la farola abre el puzle en cuanto Matías explica cómo funciona, sin despedirse', () => {
  const almacen = crearAlmacenMemoria();
  const partida = crearPartida();
  const conversacion = crearConversacion(partida, 'matias');
  conversacion.empezar();
  const [explicacion] = conversacion.elegirTema('matias-1b');
  conversacion.anotar(explicacion); // lo que hace la caja al enseñar la línea
  crearGuardado(almacen).guardarPartida(partida); // recarga a mitad

  for (const actual of [partida, crearGuardado(almacen).cargarPartida()]) {
    const farola = verEscena(actual).zonas.find(zona => zona.id === 'farola');
    assert.equal(farola.puzle, 1);
  }
});

test('CA-2-11 al recargar a mitad, la conversación empieza de nuevo y lo apuntado se conserva sin duplicar', () => {
  const almacen = crearAlmacenMemoria();
  const partida = crearPartida();
  const conversacion = crearConversacion(partida, 'rosario');
  conversacion.conocer();
  conversacion.empezar();
  decirTodo(conversacion, conversacion.elegirTema('rosario-1b'));
  crearGuardado(almacen).guardarPartida(partida); // recarga sin haberse despedido

  const continuada = crearGuardado(almacen).cargarPartida();
  assert.deepEqual(continuada.conversacionesVistas, []);
  assert.deepEqual(continuada.inventario, ['periodico']);
  assert.deepEqual(continuada.personajes, { rosario: true });

  const repetida = crearConversacion(continuada, 'rosario');
  assert.match(repetida.empezar()[0].texto, /^¡Mi alma, la aprendiza/);
  decirTodo(repetida, repetida.elegirTema('rosario-1b'));
  repetida.terminar();
  assert.deepEqual(continuada.inventario, ['periodico']);
  assert.deepEqual(continuada.pistas, ['horas-fallos', 'horas-periodico']);
  assert.deepEqual(continuada.conversacionesVistas, ['rosario-1', 'rosario-1b']);
});
