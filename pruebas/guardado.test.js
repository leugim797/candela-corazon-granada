'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { crearPartida, crearOpciones, resumirPartida } = require('../js/logica/estado.js');
const { CLAVE_PARTIDA, CLAVE_OPCIONES, crearAlmacenMemoria, crearGuardado, prepararSesion } =
  require('../js/logica/guardado.js');

const NOMBRES_PRUEBA = ['nueva', 'acto1', 'acto2', 'deduccion-sin-pruebas', 'deduccion-con-pruebas'];
NOMBRES_PRUEBA.forEach(nombre => require(`./estados/${nombre}.js`));

// Almacén que apunta cada escritura, para saber si se ha tocado.
function crearAlmacenEspia() {
  const memoria = crearAlmacenMemoria();
  const escrituras = [];
  return {
    escrituras,
    getItem: memoria.getItem,
    setItem: (clave, texto) => { escrituras.push(clave); memoria.setItem(clave, texto); },
    removeItem: clave => { escrituras.push(clave); memoria.removeItem(clave); },
  };
}

test('CA-1-04 sin partida guardada no hay nada que continuar', () => {
  assert.equal(crearGuardado(crearAlmacenMemoria()).cargarPartida(), null);
});

// Carga lo que haya escrito a mano en el almacén.
function cargarTexto(texto) {
  const almacen = crearAlmacenMemoria();
  almacen.setItem(CLAVE_PARTIDA, texto);
  return crearGuardado(almacen).cargarPartida();
}

test('CA-1-04 un JSON corrupto o con datos que no sirven cuenta como sin partida', () => {
  const casos = ['{"pantalla":', '', 'null', '7', '[]',
    JSON.stringify(crearPartida({ pantalla: 'luna' })), JSON.stringify(crearPartida({ pantalla: 'toString' })),
    JSON.stringify(crearPartida({ acto: 4 })), JSON.stringify(crearPartida({ pistas: 'ninguna' })),
    JSON.stringify(crearPartida({ inventario: null }))];
  for (const texto of casos) assert.equal(cargarTexto(texto), null, texto);
});

test('CA-1-04 a una partida a la que le falta un campo se le pone el valor inicial', () => {
  const sinCampo = crearPartida({ acto: 2, engranajes: 4 });
  delete sinCampo.inventario;
  assert.deepEqual(cargarTexto(JSON.stringify(sinCampo)), crearPartida({ acto: 2, engranajes: 4 }));
  assert.deepEqual(cargarTexto('{}'), crearPartida());
});

test('CA-1-05 la partida guarda la versión 1 y sin número se toma como la 1', () => {
  const almacen = crearAlmacenMemoria();
  crearGuardado(almacen).guardarPartida(crearPartida());
  assert.equal(JSON.parse(almacen.getItem(CLAVE_PARTIDA)).version, 1);
  const sinVersion = crearPartida({ acto: 3 });
  delete sinVersion.version;
  assert.deepEqual(cargarTexto(JSON.stringify(sinVersion)), crearPartida({ acto: 3 }));
});

test('CA-1-04 una versión mayor que la conocida o que no es un número válido cuenta como corrupta', () => {
  for (const version of [2, 0, 1.5, '1', null]) {
    assert.equal(cargarTexto(JSON.stringify(crearPartida({ version }))), null, String(version));
  }
});

test('CA-1-05 si no se puede escribir, se continúa con lo último y no con lo viejo', () => {
  const almacen = crearAlmacenMemoria();
  crearGuardado(almacen).guardarPartida(crearPartida());
  let lleno = true;
  const guardado = crearGuardado({
    getItem: almacen.getItem,
    setItem: (clave, texto) => { if (lleno) throw new Error('lleno'); almacen.setItem(clave, texto); },
  });
  assert.equal(guardado.sinGuardar(), false);
  assert.equal(guardado.guardarPartida(crearPartida({ acto: 2 })), false);
  guardado.guardarOpciones({ ...crearOpciones(), volumenMusica: 5 });
  assert.equal(guardado.sinGuardar(), true);
  assert.equal(guardado.cargarPartida().acto, 2);
  assert.equal(guardado.cargarOpciones().volumenMusica, 5);

  // En cuanto vuelve a haber sitio, se guarda de verdad y deja de estar pendiente.
  lleno = false;
  guardado.guardarPartida(crearPartida({ acto: 3 }));
  guardado.guardarOpciones(crearOpciones());
  assert.equal(guardado.sinGuardar(), false);
  assert.equal(crearGuardado(almacen).cargarPartida().acto, 3);
});

test('CA-1-05 sin almacén, partida y opciones quedan en memoria', () => {
  const guardado = crearGuardado(null);
  guardado.guardarPartida(crearPartida({ acto: 2 }));
  guardado.guardarOpciones({ ...crearOpciones(), subtitulos: false });
  assert.equal(guardado.sinGuardar(), true);
  assert.equal(guardado.cargarPartida().acto, 2);
  assert.equal(guardado.cargarOpciones().subtitulos, false);
});

test('CA-1-04 un almacén que lanza error o que no existe no rompe nada', () => {
  const fallar = () => { throw new Error('bloqueado'); };
  for (const almacen of [{ getItem: fallar, setItem: fallar, removeItem: fallar }, null]) {
    const guardado = crearGuardado(almacen);
    assert.equal(guardado.cargarPartida(), null);
    assert.equal(guardado.guardarPartida(crearPartida()), false);
    assert.deepEqual(guardado.cargarOpciones(), crearOpciones());
    assert.equal(guardado.guardarOpciones(crearOpciones()), false);
  }
});

test('CA-1-05 la partida guardada vuelve igual al cargarla', () => {
  const almacen = crearAlmacenMemoria();
  const partida = crearPartida({
    pantalla: 'tuneles', acto: 3, notas: 'Me llama "zagala"', bocetosVistos: ['aurelio'],
    pistasCompradas: { 2: 1 }, progresoPuzles: { 8: [1, 0] }, personajes: { matias: { repaso: 1 } }, engranajes: 5,
  });
  crearGuardado(almacen).guardarPartida(partida);
  assert.deepEqual(crearGuardado(almacen).cargarPartida(), partida);
  assert.equal(resumirPartida(partida), 'Acto III, Túneles y acequias');
});

test('CA-1-06 los 5 nombres de ?prueba= cargan un estado válido', () => {
  assert.deepEqual(Object.keys(Juego.estadosPrueba).sort(), [...NOMBRES_PRUEBA].sort());
  for (const nombre of NOMBRES_PRUEBA) {
    const { guardado, partidaPrueba } = prepararSesion(nombre, Juego.estadosPrueba, crearAlmacenMemoria());
    assert.deepEqual(partidaPrueba, Juego.estadosPrueba[nombre], nombre);
    assert.deepEqual(guardado.cargarPartida(), partidaPrueba, nombre);
  }
});

test('CA-1-06 un nombre desconocido abre la sesión normal, con la partida real', () => {
  const almacen = crearAlmacenMemoria();
  crearGuardado(almacen).guardarPartida(crearPartida({ acto: 2 }));
  for (const nombre of [null, '', 'otra', 'constructor', '__proto__']) {
    const { guardado, partidaPrueba } = prepararSesion(nombre, Juego.estadosPrueba, almacen);
    assert.equal(partidaPrueba, null, String(nombre));
    assert.equal(guardado.cargarPartida().acto, 2);
  }
});

test('CA-1-07 con ?prueba= no se escribe nada en el almacén real', () => {
  const almacen = crearAlmacenEspia();
  const { guardado } = prepararSesion('acto2', Juego.estadosPrueba, almacen);
  guardado.guardarPartida(crearPartida());
  guardado.guardarOpciones({ ...crearOpciones(), subtitulos: false });
  assert.deepEqual(almacen.escrituras, []);
});

test('CA-1-07 las opciones se guardan aparte y una partida nueva no las borra', () => {
  const almacen = crearAlmacenEspia();
  const guardado = crearGuardado(almacen);
  const opciones = { ...crearOpciones(), volumenMusica: 0, velocidadTexto: 'rapida', marcasNuevas: false };
  guardado.guardarOpciones(opciones);
  guardado.guardarPartida(crearPartida());
  assert.deepEqual(almacen.escrituras, [CLAVE_OPCIONES, CLAVE_PARTIDA]);
  assert.deepEqual(guardado.cargarOpciones(), opciones);
});

test('las opciones que no sirven vuelven a su valor por defecto, una a una', () => {
  const almacen = crearAlmacenMemoria();
  almacen.setItem(CLAVE_OPCIONES, '{"volumenMusica":10,"velocidadTexto":"turbo","subtitulos":"no"}');
  assert.deepEqual(crearGuardado(almacen).cargarOpciones(), { ...crearOpciones(), volumenMusica: 10 });
});
