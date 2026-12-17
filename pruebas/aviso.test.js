// Aviso "al conseguir algo": sobre el DOM de mentira, recogiendo cosas de la escena y dejando pasar el tiempo.
const test = require('node:test');
const assert = require('node:assert/strict');
const { arrancar } = require('./dom-mentira.js');
const { crearAlmacenMemoria } = require('../js/logica/guardado.js');
const { listarLogros } = require('../js/logica/cuaderno.js');
const { crearPartida } = require('../js/logica/estado.js');

const hojaDe = juego => juego.porId('avisoLogro').children[0];
const textoDe = hoja => hoja.children[1].children.map(trozo => trozo.textContent ?? trozo).join('');
const pulsar = (juego, zona) => juego.porId('escena').querySelector(`[data-zona="${zona}"]`).click();

test('CA-5-13 al recoger un objeto sale su aviso con el nombre y desaparece solo', () => {
  const juego = arrancar({ busqueda: '?prueba=nueva', almacen: crearAlmacenMemoria() });
  assert.equal(hojaDe(juego), undefined);
  pulsar(juego, 'cartel');
  assert.equal(textoDe(hojaDe(juego)), 'Cartel de «Se busca» se ha añadido al inventario');
  juego.pasarTiempo();
  assert.equal(hojaDe(juego), undefined);
});

test('CA-5-13 con la pausa delante espera a volver a la escena', () => {
  const juego = arrancar({ busqueda: '?prueba=nueva', almacen: crearAlmacenMemoria() });
  pulsar(juego, 'cartel');
  juego.porId('botonPausa').click();
  assert.equal(hojaDe(juego), undefined);
  juego.pasarTiempo();
  juego.porId('botonSeguir').click();
  assert.equal(textoDe(hojaDe(juego)), 'Cartel de «Se busca» se ha añadido al inventario');
});

test('CA-5-13 lo que ya trae la partida de prueba no se avisa', () => {
  const juego = arrancar({ busqueda: '?prueba=acto2', almacen: crearAlmacenMemoria() });
  assert.equal(hojaDe(juego), undefined);
});

test('CA-5-13 varios seguidos salen de uno en uno, con su etiqueta, y una hora corregida no cuenta', () => {
  const juego = arrancar({ busqueda: '?prueba=nueva', almacen: crearAlmacenMemoria() });
  const { avisoLogro } = juego.Juego;
  const partida = crearPartida();
  avisoLogro.empezar(partida);
  partida.pistas.push('horas-fallos', 'horas-carrera-corregida', 'mentira-alcalde');
  avisoLogro.anotar(partida);
  assert.equal(textoDe(hojaDe(juego)), 'Nueva pista en el cuaderno: Horas de los fallos');
  juego.pasarTiempo(); // se retira
  assert.equal(hojaDe(juego), undefined);
  juego.pasarTiempo(); // pausa entre avisos
  assert.equal(textoDe(hojaDe(juego)), 'Nueva pista en el cuaderno: La mentira del alcalde');
  assert.equal(hojaDe(juego).children[2].textContent, 'Prueba');
  juego.pasarTiempo();
  juego.pasarTiempo();
  assert.equal(hojaDe(juego), undefined);
});

test('CA-5-13 las horas sueltas no son un logro', () => {
  const partida = { ...crearPartida(), pistas: ['horas-matias', 'horas-carrera-corregida'] };
  assert.deepEqual(listarLogros(partida), []);
});
