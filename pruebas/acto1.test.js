'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { crearPartida } = require('../js/logica/estado.js');
const { verEscena, viajar, recoger } = require('../js/logica/escena.js');
const { crearConversacion } = require('../js/logica/dialogo.js');
const intro = require('../js/datos/intro.js');
const { textosQueFaltan } = require('../herramientas/comprobar-guion.js');

// Recoge lo que haya en la zona, como al pulsarla.
function pulsar(partida, id) {
  const zona = verEscena(partida).zonas.find(candidata => candidata.id === id);
  assert.ok(zona, `no está la zona ${id} en ${partida.pantalla}`);
  recoger(partida, zona);
}

// Habla como en la interfaz: entrada, los temas pedidos en orden y despedida.
function hablar(partida, id, ...temas) {
  assert.ok(verEscena(partida).figuras.some(figura => figura.id === id), `no está la figura ${id}`);
  const conversacion = crearConversacion(partida, id);
  const oir = lineas => lineas.forEach(linea => conversacion.anotar(linea));
  oir(conversacion.empezar());
  conversacion.conocer();
  for (const tema of temas) oir(conversacion.elegirTema(tema));
  conversacion.terminar();
}

test('CA-3-08 desde una partida nueva se llega a los objetos, los engranajes 2-5 y las conversaciones', () => {
  const partida = crearPartida();
  hablar(partida, 'rosario', 'rosario-1b'); // el cucurucho
  viajar(partida, 'carrera-darro');
  pulsar(partida, 'llave-inglesa');
  pulsar(partida, 'engranaje');
  viajar(partida, 'taller-aurelio');
  pulsar(partida, 'diario');
  pulsar(partida, 'engranaje');
  hablar(partida, 'quique', 'quique-1a', 'quique-1b', 'quique-1c', 'quique-2');
  viajar(partida, 'mirador-san-nicolas');
  pulsar(partida, 'engranaje');
  hablar(partida, 'whitfield', 'whitfield-1a', 'whitfield-1b', 'whitfield-1c', 'whitfield-favor');
  viajar(partida, 'puerta-justicia');
  pulsar(partida, 'engranaje');
  hablar(partida, 'remedios');

  assert.deepEqual(partida.inventario, ['periodico', 'llave-inglesa', 'diario-aurelio']);
  assert.deepEqual(partida.engranajesRecogidos, [2, 3, 4, 5]);
  assert.equal(partida.engranajes, 4);
  assert.deepEqual(Object.keys(partida.personajes), ['rosario', 'quique', 'whitfield', 'remedios']);
  for (const pista of ['horas-quique', 'horas-whitfield']) assert.ok(partida.pistas.includes(pista), pista);
  assert.ok(partida.conversacionesVistas.includes('whitfield-favor'));
});

test('las opciones con lupa de Quique y Whitfield piden su objeto', () => {
  const temas = (partida, id) => crearConversacion(partida, id).opciones().map(opcion => opcion.id);
  const sinNada = crearPartida();
  assert.ok(!temas(sinNada, 'quique').includes('quique-2'));
  assert.ok(!temas(sinNada, 'whitfield').includes('whitfield-favor'));
  const conPeriodico = crearPartida({ inventario: ['periodico'] });
  assert.ok(!temas(conPeriodico, 'quique').includes('quique-1c'), 'antes hay que preguntar si vio algo');
});

test('enseñar la llave inglesa a Whitfield hace el favor una sola vez', () => {
  const conversacion = crearConversacion(crearPartida({ inventario: ['llave-inglesa'] }), 'whitfield');
  assert.equal(conversacion.ensenar('llave-inglesa')[0].quien, 'candela');
  assert.equal(conversacion.ensenar('llave-inglesa')[0].quien, 'whitfield');
  assert.ok(!conversacion.opciones().some(opcion => opcion.id === 'whitfield-favor'));
});

test('Remedios da el alto y despide, todas las veces', () => {
  const partida = crearPartida({ pantalla: 'puerta-justicia' });
  for (let visita = 0; visita < 2; visita += 1) {
    const conversacion = crearConversacion(partida, 'remedios');
    assert.equal(conversacion.sinTurno, true);
    assert.equal(conversacion.empezar().length, 1);
    conversacion.terminar();
  }
  assert.equal(crearConversacion(partida, 'matias').sinTurno, false);
});

// Carga la interfaz de la introducción con una página de mentira: el vídeo falla como se le diga.
function cargarIntro(reproducir) {
  const oyentes = {};
  const elemento = id => ({
    addEventListener: (tipo, funcion) => { oyentes[`${id}.${tipo}`] = funcion; },
    pause() {},
    play: reproducir,
    currentTime: 0,
  });
  const elementos = {};
  const contexto = {
    document: { getElementById: id => (elementos[id] ??= elemento(id)) },
    Juego: { datos: { intro } },
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/interfaz/intro.js'), 'utf8'), contexto);
  return { intro: contexto.Juego.intro, elementos, oyentes };
}

test('CA-4-13 si el vídeo de introducción no se puede reproducir se entra directo al juego, una sola vez', async () => {
  const rechazado = cargarIntro(() => Promise.reject(new Error('sin códec')));
  let entradas = 0;
  rechazado.intro.empezar({ subtitulos: true, volumen: 40, terminado: () => { entradas += 1; } });
  await new Promise(setImmediate);
  assert.equal(entradas, 1);
  assert.equal(rechazado.elementos.videoIntro.volume, 0.4);

  const roto = cargarIntro(() => Promise.resolve());
  entradas = 0;
  roto.intro.empezar({ subtitulos: true, volumen: 70, terminado: () => { entradas += 1; } });
  roto.oyentes['videoIntro.error']();
  roto.oyentes['botonSaltarIntro.click']();
  assert.equal(entradas, 1);
});

test('CA-4-13 la introducción es el vídeo, con una frase del guion por plano en los cortes aprobados', () => {
  assert.equal(intro.video, 'assets/video/introduccion.mp4');
  assert.ok(fs.existsSync(path.join(__dirname, '..', intro.video)), intro.video);
  assert.deepEqual(intro.planos.map(plano => plano.desde), [0, 7, 14, 23.2, 28.6, 36.1, 45.4, 52, 59.2]);
  assert.deepEqual(textosQueFaltan().filter(falta => falta.archivo === 'js/datos/intro.js'), []);
});
