const test = require('node:test');
const assert = require('node:assert');

const { crearPartida, restaurarPartida } = require('../js/logica/estado.js');
const puzles = require('../js/logica/puzles.js');
const { verEscena } = require('../js/logica/escena.js');
const { crearConversacion } = require('../js/logica/dialogo.js');
const { horasApuntadas } = require('../js/logica/cuaderno.js');

const { mapa, reloj } = puzles;
const recargar = partida => restaurarPartida(JSON.parse(JSON.stringify(partida)));
const zonas = (partida, id) => verEscena(partida).zonas.filter(zona => zona.id === id);

// Pulsa la figura y elige un tema (o enseña algo), apuntando lo que da cada línea, como hace app.js.
function hablar(partida, personaje, { tema, ensenar } = {}) {
  const conversacion = crearConversacion(partida, personaje);
  const oir = lineas => lineas.forEach(linea => conversacion.anotar(linea));
  oir(conversacion.empezar());
  if (tema) oir(conversacion.elegirTema(tema));
  if (ensenar) oir(conversacion.ensenar(ensenar));
  conversacion.terminar();
}

// Une los puntos en el orden de las horas que hay en el cuaderno.
function unirSegunCuaderno(partida) {
  puzles.reiniciar(partida, 2);
  const horas = horasApuntadas(partida).lugares;
  horas.sort(([, una], [, otra]) => una.localeCompare(otra)).forEach(([lugar]) => mapa.unir(partida, lugar));
}

test('CA-3-04 las cinco fuentes llenan el mapa; con la hora falsa sale rota y corregida da la estrella y el código 1/3', () => {
  const partida = crearPartida();
  hablar(partida, 'matias', { tema: 'matias-1a' });
  hablar(partida, 'rosario', { tema: 'rosario-1b' });
  hablar(partida, 'quique', { tema: 'quique-1b' });
  hablar(partida, 'quique', { tema: 'quique-1c' });
  hablar(partida, 'whitfield', { tema: 'whitfield-1b' });
  assert.strictEqual(horasApuntadas(partida).lugares.length, 8);
  unirSegunCuaderno(partida);
  assert.strictEqual(mapa.comprobar(partida), 'sin-forma');
  assert.ok(!partida.pistas.includes('estrella'));

  hablar(partida, 'rosario', { ensenar: 'horas-fallos' });
  assert.ok(partida.pistas.includes('mentira-alcalde'));
  unirSegunCuaderno(partida);
  assert.strictEqual(mapa.comprobar(partida), 'resuelto');
  assert.ok(partida.puzlesResueltos.includes(2));
  assert.strictEqual(partida.pistas.filter(pista => pista === 'estrella').length, 1);
  assert.strictEqual(zonas(partida, 'plano').length, 0);
});

test('CA-3-04 la solución salta de tres en tres por el octógono', () => {
  const { lugares } = Juego.datos.puzles[2];
  const posiciones = mapa.solucion().map(lugar => lugares.indexOf(lugar));
  posiciones.slice(1).forEach((posicion, orden) => assert.strictEqual((posicion - posiciones[orden] + 8) % 8, 3));
});

test('CA-3-01 el trazo y las agujas a medias se conservan al salir y Reiniciar los borra', () => {
  const partida = crearPartida();
  assert.strictEqual(mapa.unir(partida, 'Catedral'), true);
  assert.strictEqual(mapa.unir(partida, 'Catedral'), false);
  assert.strictEqual(mapa.comprobar(partida), 'incompleto');
  reloj.poner(partida, 0, 75);
  const cargada = recargar(partida);
  assert.deepStrictEqual(mapa.trazoDe(cargada), ['Catedral']);
  assert.deepStrictEqual(reloj.horaDe(cargada), { hora: 12, minutos: 15 });
  puzles.reiniciar(cargada, 2);
  puzles.reiniciar(cargada, 3);
  assert.deepStrictEqual(mapa.trazoDe(cargada), []);
  assert.deepStrictEqual(reloj.horaDe(cargada), { hora: 3, minutos: 45 });
});

test('CA-3-02 las pistas compradas de los puzles 2 y 3 se guardan', () => {
  const partida = crearPartida({ engranajes: 2 });
  puzles.comprarPista(partida, 2);
  puzles.comprarPista(partida, 3);
  assert.strictEqual(puzles.comprarPista(partida, 3), false);
  const cargada = recargar(partida);
  assert.strictEqual(puzles.pistasCompradas(cargada, 2), 1);
  assert.strictEqual(puzles.pistasCompradas(cargada, 3), 1);
});

test('una partida anterior sin progreso de puzles carga y los puzles empiezan de cero', () => {
  const antigua = crearPartida();
  delete antigua.progresoPuzles;
  delete antigua.pistasCompradas;
  const cargada = recargar(antigua);
  assert.deepStrictEqual(mapa.trazoDe(cargada), []);
  assert.deepStrictEqual(reloj.horaDe(cargada), { hora: 3, minutos: 45 });
});

test('CA-3-05 a las 11:00 no se abre; a las 10:00 da la Orden y cambia el taller', () => {
  const partida = crearPartida({ pantalla: 'taller-aurelio', inventario: ['lente'], conversacionesVistas: ['quique-2'] });
  reloj.poner(partida, 11, 0);
  assert.strictEqual(reloj.comprobar(partida), 'cerrado');
  reloj.poner(partida, 10, 15);
  assert.strictEqual(reloj.comprobar(partida), 'cerrado');
  assert.ok(!partida.pistas.includes('orden-presion-maxima'));
  reloj.poner(partida, 10, 0);
  assert.strictEqual(reloj.comprobar(partida), 'resuelto');
  assert.ok(partida.pistas.includes('orden-presion-maxima'));
  assert.strictEqual(verEscena(partida).fondo, 'assets/fondos/taller-cajon.webp');
  assert.deepStrictEqual(zonas(partida, 'reloj').map(zona => zona.comentario), ['TA-cajon']);
});

test('CA-3-05 el reloj solo abre el puzle con la lente y el diario enseñado a Quique', () => {
  const abre = cambios => zonas(crearPartida({ pantalla: 'taller-aurelio', ...cambios }), 'reloj').map(zona => zona.puzle);
  assert.deepStrictEqual(abre({}), [undefined]);
  assert.deepStrictEqual(abre({ inventario: ['lente'] }), [undefined]);
  assert.deepStrictEqual(abre({ conversacionesVistas: ['quique-2'] }), [undefined]);
  assert.deepStrictEqual(abre({ inventario: ['lente'], conversacionesVistas: ['quique-2'] }), [3]);
});
