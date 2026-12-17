// Etapa 6, tanda A: qué pista suena en cada momento, fundidos, volúmenes y sintonías.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { arrancar } = require('./dom-mentira.js');
const { PISTAS, SINTONIAS, NIVELES, queSuena, fundidoEntre, encolar } = require('../js/logica/musica.js');
const { crearAlmacenMemoria } = require('../js/logica/guardado.js');

const enSala = cambios => queSuena({ pantalla: 'pantallaJuego', acto: 1, ...cambios });
const abrirJuego = prueba => arrancar({ busqueda: prueba ? `?prueba=${prueba}` : '', almacen: crearAlmacenMemoria() });
const sonido = juego => juego.Juego.sonido.estado();
const pasar = (juego, veces = 100) => { for (let vez = 0; vez < veces; vez += 1) juego.pasarTiempo(); };

// Guarda los audios que crea el juego para mirar su volumen y avisar de que han terminado.
function espiarAudios(juego) {
  const audios = [];
  const crear = juego.document.createElement;
  juego.document.createElement = etiqueta => {
    const elemento = crear(etiqueta);
    if (etiqueta === 'audio') audios.push(elemento);
    return elemento;
  };
  return audios;
}

test('CA-6-01 cada momento de la tabla tiene su pista', () => {
  assert.equal(queSuena({ pantalla: 'pantallaMenu' }).pista, 'm01');
  assert.equal(queSuena({ pantalla: 'pantallaCreditos', acto: 3 }).pista, 'm01');
  assert.deepEqual([1, 2, 3].map(acto => enSala({ acto }).pista), ['m03', 'm04', 'm05']);
  assert.deepEqual([1, 5, 8, 9].map(puzle => enSala({ puzle }).pista), ['m06', 'm06', 'm06', 'm11']);
  assert.equal(enSala({ momento: 'objeciones' }).pista, 'm06');
  assert.equal(enSala({ momento: 'leandro' }).pista, 'm07');
  assert.equal(enSala({ momento: 'revelacion', acto: 3 }).pista, 'm08');
  assert.equal(enSala({ momento: 'acusacion', acto: 3, credibilidad: 2 }).pista, 'm09');
  assert.equal(enSala({ momento: 'acusacion', acto: 3, credibilidad: 1 }).pista, 'm10');
  assert.equal(queSuena({ pantalla: 'pantallaIntro', acto: 2 }).pista, null);
});

test('CA-6-01 mapa, cuaderno, diálogo y pausa bajan el volumen', () => {
  assert.equal(queSuena({ pantalla: 'pantallaMapa', acto: 1 }).nivel, NIVELES.libro);
  assert.equal(queSuena({ pantalla: 'pantallaCuaderno', acto: 1 }).nivel, NIVELES.libro);
  assert.equal(enSala({ dialogo: true }).nivel, NIVELES.dialogo);
  assert.equal(enSala({ dialogo: true, momento: 'leandro' }).nivel, NIVELES.normal);
  assert.equal(enSala({ pausa: true }).nivel, NIVELES.pausa);
  assert.ok(NIVELES.pausa < NIVELES.libro && NIVELES.libro < NIVELES.dialogo && NIVELES.dialogo < 1);
});

test('CA-6-01 el acto funde en 2 s y el puzle en 1 s', () => {
  assert.equal(fundidoEntre('m03', 'm04'), 2);
  assert.equal(fundidoEntre('m03', 'm06'), 1);
  assert.equal(fundidoEntre('m11', 'm05'), 1);
});

test('CA-6-01 las pistas y sintonías citadas existen', () => {
  for (const ruta of Object.values({ ...PISTAS, ...SINTONIAS })) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', ruta)), ruta);
  }
});

test('CA-6-01 nada suena hasta el primer clic y cambiar de lugar no reinicia la pista', () => {
  const juego = abrirJuego('acto1');
  const audios = espiarAudios(juego);
  assert.equal(sonido(juego).sonando, false);
  juego.document.teclear('Tab');
  pasar(juego);
  assert.equal(sonido(juego).sonando, true);
  assert.equal(sonido(juego).volumen, 0.7);
  const creados = audios.length;
  juego.porId('salidas').querySelector('.salida').click();
  assert.equal(sonido(juego).pista, 'm03');
  assert.equal(audios.length, creados);
});

test('CA-6-01 la pausa, el mapa y el menú cambian lo que suena', () => {
  const juego = abrirJuego('acto2');
  juego.document.teclear('Tab');
  juego.porId('botonMapa').click();
  assert.deepEqual([sonido(juego).pista, sonido(juego).nivel], ['m04', NIVELES.libro]);
  juego.porId('botonCerrarMapa').click();
  juego.porId('botonPausa').click();
  assert.equal(sonido(juego).nivel, NIVELES.pausa);
  juego.porId('botonSalir').click();
  assert.equal(sonido(juego).pista, 'm01');
});

test('CA-6-01 en el juego: revelación, puzle y Leandro cambian de pista', () => {
  assert.equal(sonido(abrirJuego('deduccion-con-pruebas')).pista, 'm08');
  assert.equal(sonido(abrirJuego('puzle3')).pista, 'm03');
  const juego = abrirJuego('nueva');
  juego.porId('escena').querySelector('[data-figura="leandro"]').click();
  assert.equal(sonido(juego).pista, 'm07');
});

test('CA-6-02 cada volumen se aplica al momento y a cero no suena nada', () => {
  const juego = abrirJuego('acto1');
  const audios = espiarAudios(juego);
  juego.document.teclear('Tab');
  pasar(juego);
  const controles = juego.porId('formularioOpciones').elements;
  const valores = { volumenMusica: '0', volumenEfectos: '0' };
  juego.porId('formularioOpciones').elements = new Proxy({}, {
    get: (_, nombre) => (nombre in valores ? { value: valores[nombre] } : controles[nombre]),
  });
  juego.porId('formularioOpciones').lanzar('input');
  assert.equal(sonido(juego).volumen, 0);
  const creados = audios.length;
  juego.Juego.sonido.sintonia('s01');
  assert.equal(audios.length, creados);
  assert.equal(sonido(juego).sintonia, null);
});

test('CA-6-03 el aviso de un objeto suena con S02 y la música baja y vuelve', () => {
  const juego = abrirJuego('nueva');
  const audios = espiarAudios(juego);
  juego.document.teclear('Tab');
  pasar(juego, 1);
  juego.porId('escena').querySelector('[data-zona="cartel"]').click();
  assert.equal(sonido(juego).sintonia, 's02');
  const sintonia = audios.find(audio => audio.src === SINTONIAS.s02);
  assert.equal(sintonia.volume, 0.8);
  sintonia.lanzar('ended');
  assert.equal(sonido(juego).sintonia, null);
});

test('CA-6-03 actualizar una pista suena con S01 y no se repite cuando ya hay aviso', () => {
  const juego = abrirJuego('nueva');
  const audios = espiarAudios(juego);
  juego.document.teclear('Tab');
  const { avisoLogro } = juego.Juego;
  const partida = { pistas: [], inventario: [] };
  const sonadas = () => audios.filter(audio => audio.src === SINTONIAS.s01).length;
  const terminar = () => audios.filter(audio => audio.src === SINTONIAS.s01).at(-1).lanzar('ended');
  avisoLogro.empezar(partida);
  // La primera hora llega con su ficha: suena una sola vez, con el aviso.
  partida.pistas.push('horas-fallos', 'horas-matias');
  avisoLogro.anotar(partida);
  assert.equal(sonadas(), 1);
  assert.deepEqual([...sonido(juego).pendientes], []);
  terminar();
  // La segunda solo actualiza la ficha.
  partida.pistas.push('horas-quique');
  avisoLogro.anotar(partida);
  assert.equal(sonadas(), 2);
  terminar();
  avisoLogro.anotar(partida);
  assert.equal(sonadas(), 2);
});

test('CA-6-03 las sintonías van de una en una y la larga espera a las cortas', () => {
  assert.deepEqual(encolar(['s06'], 's01'), ['s01', 's06']);
  assert.deepEqual(encolar(['s03'], 's06'), ['s03', 's06']);
  const juego = abrirJuego('acto2');
  const audios = espiarAudios(juego);
  juego.document.teclear('Tab');
  juego.Juego.sonido.sintonia('s03');
  juego.Juego.sonido.sintonia('s06');
  juego.Juego.sonido.sintonia('s01');
  assert.equal(sonido(juego).sintonia, 's03');
  assert.deepEqual([...sonido(juego).pendientes], ['s01', 's06']);
  audios.find(audio => audio.src === SINTONIAS.s03).lanzar('ended');
  assert.equal(sonido(juego).sintonia, 's01');
});

test('CA-6-03 la música entra mientras S06 acaba', () => {
  const juego = abrirJuego('acto2');
  const audios = espiarAudios(juego);
  juego.document.teclear('Tab');
  pasar(juego);
  juego.Juego.sonido.sintonia('s06');
  pasar(juego);
  assert.equal(sonido(juego).volumen, 0);
  const larga = audios.find(audio => audio.src === SINTONIAS.s06);
  Object.assign(larga, { duration: 21, currentTime: 19 });
  larga.lanzar('timeupdate');
  pasar(juego);
  assert.equal(sonido(juego).volumen, 0.7);
  assert.equal(larga.volume, 0.4);
});
