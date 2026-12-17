// Partidas largas en la interfaz: un jugador automático que solo pulsa lo que se ve (figuras, zonas, salidas y
// respuestas). Los puzles se resuelven con su solución a través de la lógica.
const test = require('node:test');
const assert = require('node:assert/strict');
const { arrancar } = require('./dom-mentira.js');
const { crearAlmacenMemoria } = require('../js/logica/guardado.js');
const { crearPartida } = require('../js/logica/estado.js');

const PRUEBAS = ['mentira-alcalde', 'orden-presion-maxima', 'testimonio-joaquin'];
const MAXIMO_PASOS = 4000;

const visible = ({ porId }, id) => !porId(id).hidden;
const guardada = ({ almacen }) => JSON.parse(almacen.getItem('candela.partida'));

function jugar(almacen = crearAlmacenMemoria()) {
  const juego = arrancar({ almacen });
  juego.almacen = almacen;
  // El tablero no se pinta (el DOM de mentira no da para todos): basta con saber qué puzle se ha abierto.
  juego.Juego.puzle.abrir = (partida, id) => { juego.puzle = { partida, id }; };
  return juego;
}

function resolverPuzle(juego) {
  const { partida, id } = juego.puzle;
  const { farola, mapa, reloj, telescopio, mosaico, leones, valvulas, corazon } = juego.Juego.puzles;
  const girar = (baldosa, veces) => { for (let vez = 0; vez < veces; vez += 1) mosaico.girar(partida, baldosa); };
  const soluciones = {
    1: () => {
      farola.colocar(partida, 'grande', 'arriba-1');
      farola.colocar(partida, 'pequena-1', 'arriba-2');
      farola.comprobar(partida);
    },
    2: () => {
      mapa.solucion().forEach(lugar => mapa.unir(partida, lugar));
      mapa.comprobar(partida);
    },
    3: () => {
      reloj.poner(partida, 10, 0);
      reloj.comprobar(partida);
    },
    4: () => {
      Object.entries(telescopio.MANDOS).forEach(([mando, { solucion }]) => telescopio.mover(partida, mando, solucion));
      telescopio.anotarDestellos(partida);
    },
    6: () => {
      mosaico.HUECOS_LIBRES.forEach(hueco => mosaico.mover(partida, hueco, hueco));
      girar('13', 2);
      girar('31', 3);
      girar('43', 1);
      mosaico.comprobar(partida);
    },
    7: () => leones.ORDEN.forEach(hora => leones.despertar(partida, hora)),
    8: () => ['A', 'B', 'B', 'C', 'D', 'D'].forEach(valvula => valvulas.girar(partida, valvula)),
    9: () => {
      juego.Juego.datos.puzles[9].anillos.forEach(({ solucion }, anillo) => {
        while (corazon.piezasArriba(partida)[anillo] !== solucion) corazon.girar(partida, anillo);
      });
      corazon.comprobar(partida);
    },
  };
  soluciones[id]();
  // Si aún no se deja (le falta algo), se sale y se vuelve más tarde.
  juego.porId(partida.puzlesResueltos.includes(id) ? 'botonSeguirResuelto' : 'botonSalirPuzle').click();
}

// Todas las respuestas, pasando las páginas de «Más».
function respuestas(juego) {
  const botones = new Map();
  for (let pagina = 0; pagina < 5; pagina += 1) {
    juego.porId('listaOpciones').children.forEach(boton => {
      if (!botones.has(boton.dataset.opcion)) botones.set(boton.dataset.opcion, boton);
    });
    if (juego.porId('botonMasOpciones').hidden) break;
    juego.porId('botonMasOpciones').onclick();
  }
  return botones;
}

function contestar(juego, memoria) {
  const botones = respuestas(juego);
  const ids = [...botones.keys()];
  const partida = guardada(juego);
  const pulsar = id => botones.get(id).click();

  // Puzle 5: cada objeción se contesta enseñando su prueba.
  if (ids.includes('frase-1')) {
    memoria.objecion = juego.Juego.datos.personajes.remedios.puerta.objeciones[memoria.objeciones % 3].prueba;
    memoria.objeciones += 1;
    return pulsar('ensenar');
  }
  // Lista de «Enseñar…».
  if (ids.includes('volver')) {
    if (memoria.objecion) {
      const prueba = memoria.objecion;
      memoria.objecion = null;
      return pulsar(prueba);
    }
    const nueva = ids.find(id => id !== 'volver' && !memoria.ensenado.has(clave(memoria, partida, id)));
    if (nueva) memoria.ensenado.add(clave(memoria, partida, nueva));
    return pulsar(nueva ?? 'volver');
  }
  const tema = ids.find(id => !['repites', 'ensenar', 'adios', 'acusar'].includes(id));
  if (tema) return pulsar(tema);
  if (ids.includes('acusar') && PRUEBAS.every(prueba => partida.pistas.includes(prueba))) return pulsar('acusar');
  const quedaPorEnsenar = Object.entries(juego.Juego.datos.ensenables).some(([id, { lista }]) =>
    partida[lista].includes(id) && !memoria.ensenado.has(clave(memoria, partida, id)));
  return pulsar(ids.includes('ensenar') && quedaPorEnsenar ? 'ensenar' : 'adios');
}

const clave = (memoria, partida, cosa) => `${memoria.con}:${cosa}:${partida.acto}:${partida.puzlesResueltos.length}`;

// En la escena: lo que no se haya pulsado desde el último avance; si no queda nada, la salida menos visitada.
function explorar(juego, memoria) {
  const partida = guardada(juego);
  const avance = [partida.pistas, partida.inventario, partida.puzlesResueltos, partida.conversacionesVistas]
    .map(lista => lista.length).join('-');
  const nombre = ({ dataset }) => dataset.figura ?? dataset.zona;
  const pendiente = juego.porId('escena').children
    .find(boton => !memoria.pulsado.has(`${partida.pantalla}:${nombre(boton)}:${avance}`));
  if (pendiente) {
    memoria.pulsado.add(`${partida.pantalla}:${nombre(pendiente)}:${avance}`);
    if (pendiente.dataset.figura) memoria.con = pendiente.dataset.figura;
    pendiente.click();
    return;
  }
  const visitas = destino => memoria.visitas.get(destino) ?? 0;
  const [salida] = [...juego.porId('salidas').children]
    .sort((una, otra) => visitas(una.dataset.destino) - visitas(otra.dataset.destino));
  assert.ok(salida, `sin salidas en ${partida.pantalla}`);
  memoria.visitas.set(salida.dataset.destino, visitas(salida.dataset.destino) + 1);
  memoria.con = 'aurelio'; // el único que habla solo al entrar
  salida.click();
}

// Juega hasta la pantalla de Fin.
function jugarHastaElFinal(juego) {
  const memoria = { con: 'aurelio', pulsado: new Set(), ensenado: new Set(), visitas: new Map(), objeciones: 0 };
  for (let paso = 0; paso < MAXIMO_PASOS; paso += 1) {
    assert.ok(!visible(juego, 'pantallaFinalMalo'), 'ha salido el final malo');
    if (visible(juego, 'pantallaFinalBueno')) return;
    if (visible(juego, 'pantallaIntro')) juego.porId('botonSaltarIntro').click();
    else if (visible(juego, 'pantallaActo')) juego.porId('botonContinuarActo').click();
    else if (visible(juego, 'pantallaPuzle')) resolverPuzle(juego);
    else if (visible(juego, 'pantallaAcusacion')) {
      const momento = Number(juego.porId('momentoAcusacion').textContent.match(/\d/)[0]);
      const { prueba } = juego.Juego.datos.acusacion.momentos[momento - 1];
      juego.porId('listaPruebas').querySelector(`[data-prueba="${prueba}"]`).click();
      juego.porId('botonPresentar').click();
    } else if (visible(juego, 'cajaDialogo')) juego.document.teclear('Escape');
    else if (visible(juego, 'cajaOpciones')) contestar(juego, memoria);
    else explorar(juego, memoria);
  }
  const { pantalla, acto, pistas, inventario, puzlesResueltos } = guardada(juego);
  assert.fail(`atascado: ${JSON.stringify({ pantalla, acto, puzlesResueltos, pistas, inventario })}`);
}

test('CA-5-08 sin pruebas: final malo, volver a investigar, conseguirlas y ganar', () => {
  const almacen = crearAlmacenMemoria();
  const { Juego } = arrancar();
  almacen.setItem('candela.partida', JSON.stringify(Juego.estadosPrueba['deduccion-sin-pruebas']));
  const juego = jugar(almacen);
  juego.porId('botonContinuar').click();

  // Revelación y acusación a ciegas hasta perder.
  const responder = opcion => {
    for (let linea = 0; visible(juego, 'cajaDialogo') && linea < 100; linea += 1) juego.document.teclear('Escape');
    if (opcion) respuestas(juego).get(opcion).click();
  };
  ['aurelio-1a', 'revelacion', 'aurelio-1c'].forEach(responder);
  responder();
  for (let fallo = 0; fallo < 3; fallo += 1) {
    juego.porId('listaPruebas').querySelector('[data-prueba="llave-inglesa"]').click();
    juego.porId('botonPresentar').click();
    responder();
  }
  juego.porId('botonSaltarIntro').click();
  juego.porId('botonInvestigar').click();
  assert.ok(PRUEBAS.every(prueba => !guardada(juego).pistas.includes(prueba)));

  jugarHastaElFinal(juego);
  assert.ok(PRUEBAS.every(prueba => guardada(juego).pistas.includes(prueba)));
  assert.ok(guardada(juego).puzlesResueltos.includes(9));
});

test('CA-5-07 partida completa desde «Nueva partida» hasta el final bueno, y otra nueva empieza limpia', () => {
  const juego = jugar();
  juego.porId('botonNueva').click();
  jugarHastaElFinal(juego);
  const terminada = guardada(juego);
  assert.deepEqual([1, 2, 4, 5, 6, 7, 9].filter(puzle => !terminada.puzlesResueltos.includes(puzle)), []);

  juego.porId('botonFinMenu').click();
  juego.porId('botonNueva').click();
  assert.ok(visible(juego, 'modalConfirmar'));
  juego.porId('botonBorrar').click();
  juego.porId('botonSaltarIntro').click();
  assert.deepEqual(guardada(juego), crearPartida({ presentacionPendiente: true }));
  assert.ok(visible(juego, 'pantallaJuego'));
  assert.equal(juego.porId('nombreActo').textContent, 'Acto I');
  assert.equal(juego.porId('contadorEngranajes').textContent, 0);
});

test('CA-5-07 continuar una partida ya presentada o cargar con ?prueba= no vuelve a lanzar el monólogo', () => {
  const almacen = crearAlmacenMemoria();
  almacen.setItem('candela.partida', JSON.stringify(crearPartida()));
  const continuada = arrancar({ almacen });
  continuada.porId('botonContinuar').click();
  const deEjemplo = arrancar({ busqueda: '?prueba=nueva' });
  for (const juego of [continuada, deEjemplo]) {
    assert.ok(visible(juego, 'pantallaJuego'));
    assert.ok(!visible(juego, 'cajaDialogo'));
  }
});
