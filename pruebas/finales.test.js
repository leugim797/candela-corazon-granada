// Finales en la interfaz: se juega el Acto III pulsando botones sobre el DOM de mentira.
const test = require('node:test');
const assert = require('node:assert/strict');
const { arrancar } = require('./dom-mentira.js');
const { crearAlmacenMemoria } = require('../js/logica/guardado.js');

const PRUEBAS = ['mentira-alcalde', 'orden-presion-maxima', 'testimonio-joaquin'];

const visible = ({ porId }, id) => !porId(id).hidden;

// Pasa líneas de diálogo hasta que toque elegir o se cierre la caja.
function seguir(juego) {
  for (let vuelta = 0; visible(juego, 'cajaDialogo') && visible(juego, 'pantallaJuego'); vuelta += 1) {
    assert.ok(vuelta < 100, 'el diálogo no se acaba');
    juego.document.teclear('Escape');
  }
}

function responder(juego, opcion) {
  const boton = juego.porId('listaOpciones').querySelector(`[data-opcion="${opcion}"]`);
  assert.ok(boton, `no sale la respuesta ${opcion}`);
  boton.click();
  seguir(juego);
}

// La revelación de Aurelio, hasta llegar a la acusación.
function hastaAcusacion(juego) {
  seguir(juego);
  for (const tema of ['aurelio-1a', 'revelacion', 'aurelio-1c']) responder(juego, tema);
  assert.ok(visible(juego, 'pantallaAcusacion'));
}

function presentar(juego, prueba) {
  juego.porId('listaPruebas').querySelector(`[data-prueba="${prueba}"]`).click();
  juego.porId('botonPresentar').click();
  seguir(juego);
}

function perder(juego) {
  for (let fallo = 0; fallo < 3; fallo += 1) presentar(juego, 'llave-inglesa');
  assert.ok(visible(juego, 'pantallaIntro'), 'no empieza la narración del final malo');
  assert.equal(juego.porId('videoIntro').src, 'assets/video/final-malo.mp4'); // CA-6-18
  assert.equal(juego.porId('subtituloIntro').textContent, 'Nadie creyó a la aprendiza.');
  juego.porId('botonSaltarIntro').click();
  assert.ok(visible(juego, 'pantallaFinalMalo'));
}

// Gira cada anillo hasta su solución y tira de la palanca.
function resolverCorazon(juego) {
  assert.ok(visible(juego, 'pantallaPuzle'), 'no sale el puzle 9');
  const area = juego.porId('areaPuzle');
  const anillos = area.querySelectorAll('.anillo');
  const partida = () => juego.partida;
  juego.Juego.datos.puzles[9].anillos.forEach(({ solucion }, indice) => {
    for (let giro = 0; juego.Juego.puzles.corazon.piezasArriba(partida())[indice] !== solucion; giro += 1) {
      assert.ok(giro < 20);
      anillos[indice].click();
    }
  });
  area.querySelector('.despertar').click();
  juego.pasarTiempo(); // el latido
  juego.porId('botonSeguirResuelto').click();
  seguir(juego);
}

// Arranca y apunta la partida que recibe el puzle.
function jugar(opciones) {
  const juego = arrancar(opciones);
  const { abrir } = juego.Juego.puzle;
  juego.Juego.puzle.abrir = (partida, id) => {
    juego.partida = partida;
    abrir(partida, id);
  };
  return juego;
}

// Almacén que sobrevive a la "recarga", con la partida de ejemplo ya guardada.
function almacenCon(nombre) {
  const almacen = crearAlmacenMemoria();
  const { Juego } = arrancar();
  almacen.setItem('candela.partida', JSON.stringify(Juego.estadosPrueba[nombre]));
  return almacen;
}
function continuar(almacen) {
  const juego = jugar({ almacen });
  juego.porId('botonContinuar').click();
  return juego;
}

test('CA-5-06 «Volver a intentarlo» vuelve al inicio de la deducción con los tres engranajes', () => {
  const juego = jugar({ busqueda: '?prueba=deduccion-con-pruebas' });
  hastaAcusacion(juego);
  perder(juego);
  juego.porId('botonIntentar').click();
  seguir(juego);
  assert.ok(visible(juego, 'pantallaAcusacion'));
  assert.equal(juego.porId('momentoAcusacion').textContent, 'Momento 1 de 3');
  const engranajes = juego.porId('engranajesCredibilidad').children;
  assert.equal(engranajes.filter(engranaje => engranaje.className !== 'perdido').length, 3);
});

test('CA-5-06 «Volver a investigar» vuelve a la Sala sin Leandro, con Aurelio y el mapa', () => {
  const almacen = almacenCon('deduccion-con-pruebas');
  const juego = continuar(almacen);
  hastaAcusacion(juego);
  perder(juego);
  juego.porId('botonInvestigar').click();
  assert.ok(visible(juego, 'pantallaJuego'));
  assert.match(juego.porId('textoDialogo').textContent + juego.porId('restoDialogo').textContent, /Aún hay tiempo/);

  // Recargar a media frase de Aurelio la repite.
  const recargado = continuar(almacen);
  assert.match(recargado.porId('restoDialogo').textContent + recargado.porId('textoDialogo').textContent, /Aún hay tiempo/);
  seguir(recargado);
  responder(recargado, 'adios');
  assert.equal(recargado.porId('nombreLugar').textContent, 'Sala del Corazón');
  assert.deepEqual(recargado.porId('escena').children.map(nodo => nodo.dataset.figura).filter(Boolean), ['aurelio']);
  assert.equal(recargado.porId('salidas').hidden, false);
  recargado.porId('botonMapa').click();
  assert.ok(visible(recargado, 'pantallaMapa'));

  // Al volver a hablarle ya no repite el encargo y ofrece llamar al alcalde.
  recargado.porId('botonCerrarMapa').click();
  recargado.porId('escena').querySelector('[data-figura="aurelio"]').click();
  responder(recargado, 'acusar');
  assert.ok(visible(recargado, 'pantallaAcusacion'));
});

test('CA-5-06 recargar en el final malo o en la elección lo vuelve a mostrar', () => {
  const almacen = almacenCon('deduccion-con-pruebas');
  const juego = continuar(almacen);
  hastaAcusacion(juego);
  perder(juego);
  const recargado = continuar(almacen);
  assert.ok(visible(recargado, 'pantallaIntro'));
  recargado.porId('botonSaltarIntro').click();
  assert.ok(visible(recargado, 'pantallaFinalMalo'));
});

test('CA-5-07 el puzle 9 correcto lleva al final bueno y a los créditos', () => {
  const juego = jugar({ busqueda: '?prueba=deduccion-con-pruebas' });
  hastaAcusacion(juego);
  PRUEBAS.forEach(prueba => presentar(juego, prueba));
  resolverCorazon(juego);
  assert.ok(visible(juego, 'pantallaIntro'), 'no empieza la narración del final bueno');
  assert.equal(juego.porId('videoIntro').src, 'assets/video/final-bueno.mp4'); // CA-6-18
  assert.match(juego.porId('subtituloIntro').textContent, /^El Corazón de Granada volvió a latir/);
  juego.porId('botonSaltarIntro').click();
  assert.ok(visible(juego, 'pantallaFinalBueno'));
  juego.porId('botonVerCreditos').click();
  assert.ok(visible(juego, 'pantallaCreditos'));
  juego.porId('botonVolverMenu').click();
  assert.ok(visible(juego, 'pantallaMenu'));

  // Con el final visto, «Continuar» enseña la pantalla de Fin.
  juego.porId('botonContinuar').click();
  assert.ok(visible(juego, 'pantallaFinalBueno'));
  juego.porId('botonFinMenu').click();
  assert.ok(visible(juego, 'pantallaMenu'));
});

test('CA-5-07 recargar con el puzle 9 resuelto y el final sin ver saca el final', () => {
  const almacen = almacenCon('deduccion-con-pruebas');
  const juego = continuar(almacen);
  hastaAcusacion(juego);
  PRUEBAS.forEach(prueba => presentar(juego, prueba));
  resolverCorazon(juego);
  const recargado = continuar(almacen);
  assert.ok(visible(recargado, 'pantallaIntro'));
  recargado.porId('botonSaltarIntro').click();
  assert.ok(visible(recargado, 'pantallaFinalBueno'));
});

test('CA-5-15 en la acusación, Pausa y Escape abren la pausa y se puede salir al menú', () => {
  const juego = jugar({ busqueda: '?prueba=deduccion-con-pruebas' });
  hastaAcusacion(juego);
  juego.document.teclear('Escape');
  assert.ok(visible(juego, 'modalPausa'));
  juego.document.teclear('Escape');
  assert.ok(!visible(juego, 'modalPausa') && visible(juego, 'pantallaAcusacion'));
  juego.porId('botonPausaAcusacion').click();
  assert.ok(visible(juego, 'modalPausa'));
  juego.porId('botonSalir').click();
  assert.ok(visible(juego, 'pantallaMenu'));
  // Al volver, se empieza hablando con Aurelio.
  juego.porId('botonContinuar').click();
  juego.porId('escena').querySelector('[data-figura="aurelio"]').click();
  responder(juego, 'acusar');
  assert.ok(visible(juego, 'pantallaAcusacion'));
});

test('CA-6-19 con los subtítulos desactivados, el final no enseña ninguna frase', () => {
  const almacen = almacenCon('deduccion-con-pruebas');
  almacen.setItem('candela.opciones', JSON.stringify({ subtitulos: false }));
  const juego = continuar(almacen);
  hastaAcusacion(juego);
  for (let fallo = 0; fallo < 3; fallo += 1) presentar(juego, 'llave-inglesa');
  assert.ok(visible(juego, 'pantallaIntro'));
  for (const { desde } of juego.Juego.datos.finalMalo.planos) {
    juego.porId('videoIntro').currentTime = desde;
    juego.porId('videoIntro').lanzar('timeupdate');
    assert.equal(juego.porId('subtituloIntro').hidden, true);
  }
});

test('CA-5-17 las placas que caían sobre la farola van apartadas en Plaza Nueva y Carrera del Darro', () => {
  const estilos = require('node:fs').readFileSync(require('node:path').join(__dirname, '../css/pantallas.css'), 'utf8');
  for (const destino of ['carrera-darro', 'taller-aurelio']) {
    assert.match(estilos, new RegExp(`\\.salida\\.derecha\\[data-destino="${destino}"\\] \\{[^}]*right: calc\\(3 \\* var\\(--e-8\\)`));
  }
});

test('CA-5-08 el Acto III se termina desde ?prueba=deduccion-con-pruebas', () => {
  const juego = jugar({ busqueda: '?prueba=deduccion-con-pruebas' });
  hastaAcusacion(juego);
  PRUEBAS.forEach(prueba => presentar(juego, prueba));
  resolverCorazon(juego);
  // El vídeo entero, sin saltarlo.
  juego.porId('videoIntro').lanzar('ended');
  assert.ok(visible(juego, 'pantallaFinalBueno'));
});

test('CA-5-08 el Acto III se termina desde ?prueba=deduccion-sin-pruebas', () => {
  const juego = jugar({ busqueda: '?prueba=deduccion-sin-pruebas' });
  hastaAcusacion(juego);
  perder(juego);
});
