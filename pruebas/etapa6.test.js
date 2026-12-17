// Etapa 6, tanda 0: telescopio, despedida de Remedios, vuelta al puzle 5 y arranque en Plaza Nueva.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { arrancar } = require('./dom-mentira.js');
const { crearPartida } = require('../js/logica/estado.js');
const { crearGuardado, crearAlmacenMemoria } = require('../js/logica/guardado.js');
const { crearConversacion } = require('../js/logica/dialogo.js');

const PRUEBAS = ['vapor-nocturno', 'diario-aurelio', 'estrella'];
const visible = ({ porId }, id) => !porId(id).hidden;

test('CA-6-08 el telescopio espera a la hora al soltar, funde y después destella con su comentario', () => {
  const juego = arrancar();
  const { telescopio } = juego.Juego.puzles;
  const partida = crearPartida();
  const { orientacion, enfoque, hora } = telescopio.MANDOS;
  telescopio.mover(partida, 'orientacion', orientacion.solucion);
  telescopio.mover(partida, 'enfoque', enfoque.solucion);
  const comentarios = [];
  const contenedor = juego.document.createElement('div');
  juego.Juego.areasPuzle[4]({ contenedor, partida, guardar() {}, resuelto() {},
    comentar: clave => comentarios.push(clave) }).pintar();

  const selector = contenedor.children[5];
  const [etiqueta, , control] = selector.children;
  assert.equal(etiqueta.textContent, 'Esperar hasta las…');
  const destello = contenedor.children[0].children[0].children[2];
  let encendidos = 0;
  destello.classList = { add() {}, remove() {}, toggle: (_, encendido) => { if (encendido) encendidos += 1; } };

  comentarios.length = 0;
  control.value = hora.solucion;
  control.lanzar('input'); // arrastrando: todavía no se ve la torre a esa hora
  juego.pasarTiempo();
  assert.deepEqual(comentarios, [null]);

  control.lanzar('change');
  juego.pasarTiempo(); // vista tapada
  assert.equal(comentarios.at(-1), null);
  assert.equal(encendidos, 0);
  juego.pasarTiempo(); // destapada
  assert.equal(comentarios.at(-1), 'destellos');
  assert.equal(encendidos, 0);
  juego.pasarTiempo();
  assert.equal(encendidos, 1);
  assert.equal(juego.Juego.datos.puzles[4].comentarios.destellos,
    '(¡Ya empieza! Largos y cortos… no puedo perderme ni uno.)');
});

test('CA-6-12 ninguna conversación se queda con la despedida vacía', () => {
  const juego = arrancar();
  const { personajes } = juego.Juego.datos;
  assert.equal(personajes.remedios.adios, '«Gracias, Doña Remedios.»');
  for (const id of Object.keys(personajes)) {
    for (const acto of [1, 2, 3]) {
      const opciones = crearConversacion(crearPartida({ acto }), id).opciones();
      for (const { tipo, texto } of opciones) assert.ok(texto, `${id}, acto ${acto}: ${tipo} sin texto`);
    }
    assert.match(personajes[id].adios, /^«.+»$/, id);
  }
});

// Puerta de la Justicia con las tres pruebas, como queda guardada antes de hablar con Remedios.
const conPruebas = () => crearPartida({ pantalla: 'puerta-justicia', pistas: ['vapor-nocturno', 'estrella'],
  inventario: ['diario-aurelio'] });

test('CA-6-13 tras fallar y recargar se vuelve a la objeción fallada, con su saludo', () => {
  for (const [fallada, saludo] of [[0, /^Alto\./], [1, /^¿Tú otra vez\? Te lo repito/], [2, /^¿Tú otra vez\? Aún no/]]) {
    const guardado = crearGuardado(crearAlmacenMemoria());
    const partida = conPruebas();
    const conversacion = crearConversacion(partida, 'remedios');
    for (let indice = 0; indice < fallada; indice += 1) conversacion.responder(indice, PRUEBAS[indice]);
    conversacion.responder(fallada);
    guardado.guardarPartida(partida);

    const recargada = guardado.cargarPartida();
    const vuelta = crearConversacion(recargada, 'remedios');
    assert.equal(vuelta.objecionInicial, fallada);
    assert.match(vuelta.empezar()[0].texto, saludo);
  }
});

test('CA-6-13 sin alguna condición de la puerta, o en una partida anterior, Remedios da el alto', () => {
  const sinPruebas = crearPartida({ pantalla: 'puerta-justicia', progresoPuzles: { 5: { objecion: 2 } } });
  assert.match(crearConversacion(sinPruebas, 'remedios').empezar()[0].texto, /^Alto\./);
  const anterior = crearConversacion(conPruebas(), 'remedios');
  assert.equal(anterior.objecionInicial, 0);
  assert.match(anterior.empezar()[0].texto, /^Alto\./);
});

test('CA-6-14 la partida nueva empieza con los dos pensamientos y el Cuaderno brilla en el segundo', () => {
  const almacen = crearAlmacenMemoria();
  const juego = arrancar({ almacen });
  let brilla = false;
  juego.porId('botonCuaderno').classList.toggle = (_, activo) => { brilla = activo; };
  const escape = () => juego.document.teclear('Escape');
  const texto = () => juego.porId('textoDialogo').textContent + juego.porId('restoDialogo').textContent;

  juego.porId('botonNueva').click();
  juego.porId('botonSaltarIntro').click();
  assert.equal(juego.porId('cajaDialogo').hidden, false);
  assert.match(texto(), /^\(Granada a oscuras/);
  assert.equal(brilla, false);
  escape(); // completa la línea
  escape();
  assert.match(texto(), /^\(Armada con mi cuaderno/);
  assert.equal(brilla, true);
  escape();
  escape();
  assert.equal(juego.porId('cajaDialogo').hidden, true);
  assert.equal(brilla, false);

  // Al recargar y continuar no se repiten.
  const recargado = arrancar({ almacen });
  recargado.porId('botonContinuar').click();
  assert.equal(recargado.porId('cajaDialogo').hidden, true);
});

const textoDe = juego => juego.porId('textoDialogo').textContent + juego.porId('restoDialogo').textContent;

test('CA-6-14 recargar durante la introducción o a media frase no pierde los dos pensamientos', () => {
  const almacen = crearAlmacenMemoria();
  arrancar({ almacen }).porId('botonNueva').click(); // se recarga con la introducción a medias
  for (let vez = 0; vez < 2; vez += 1) { // la segunda recarga llega sin haber terminado de oírlos
    const juego = arrancar({ almacen });
    juego.porId('botonContinuar').click();
    assert.equal(juego.porId('cajaDialogo').hidden, false);
    assert.match(textoDe(juego), /^\(Granada a oscuras/);
  }
  const juego = arrancar({ almacen });
  juego.porId('botonContinuar').click();
  for (let pulsacion = 0; pulsacion < 4; pulsacion += 1) juego.document.teclear('Escape');
  assert.equal(juego.porId('cajaDialogo').hidden, true);
  assert.equal(crearGuardado(almacen).cargarPartida().presentacionPendiente, false);
});

test('CA-6-14 una partida anterior al cambio carga completa y sin los pensamientos', () => {
  const almacen = crearAlmacenMemoria();
  const { presentacionPendiente, ...anterior } = crearPartida({ inventario: ['llave-inglesa'], engranajes: 2 });
  crearGuardado(almacen).guardarPartida(anterior);
  assert.deepEqual(crearGuardado(almacen).cargarPartida(), { ...anterior, presentacionPendiente: false });
  const juego = arrancar({ almacen });
  juego.porId('botonContinuar').click();
  assert.equal(juego.porId('cajaDialogo').hidden, true);
});

test('CA-6-09 destellan los objetos sin recoger; los engranajes y lo ya recogido, no', () => {
  const almacen = crearAlmacenMemoria();
  crearGuardado(almacen).guardarPartida(crearPartida({ pantalla: 'taller-aurelio' }));
  const juego = arrancar({ almacen });
  juego.porId('botonContinuar').click();
  const zona = id => juego.porId('escena').querySelector(`[data-zona="${id}"]`);
  assert.equal(zona('diario').className, 'zona por-recoger');
  assert.equal(zona('engranaje').className, 'zona');
  assert.equal(zona('plano').className, 'zona');
  zona('diario').click();
  assert.equal(zona('diario'), null);
  assert.equal(juego.porId('escena').querySelector('.por-recoger'), null);
});

test('CA-6-18 tras el puzle 7 sale el vídeo de los leones, sin subtítulos; el clic pasa de plano', () => {
  const juego = arrancar({ busqueda: '?prueba=puzle7' });
  let abierto;
  juego.Juego.puzle.abrir = partida => { abierto = partida; };
  juego.porId('escena').querySelector('[data-zona="fuente"]').click();
  const { leones } = juego.Juego.puzles;
  leones.ORDEN.forEach(hora => leones.despertar(abierto, hora));
  juego.porId('botonSeguirResuelto').click();

  const video = juego.porId('videoIntro');
  assert.ok(visible(juego, 'pantallaIntro'));
  assert.equal(video.src, 'assets/video/leones.mp4');
  assert.ok(fs.existsSync(path.join(__dirname, '..', video.src)), video.src);
  assert.equal(juego.porId('subtituloIntro').hidden, true);
  for (const corte of [10.56, 33.96]) {
    juego.porId('botonAvanzarIntro').click();
    assert.equal(video.currentTime, corte);
  }
  juego.porId('botonAvanzarIntro').click(); // en el último plano, se sigue con el juego
  assert.ok(visible(juego, 'pantallaJuego'));
});

test('CA-6-19 cada frase de los finales se ve desde su corte hasta el siguiente', () => {
  const cortes = { finalBueno: [0, 7.72, 15.28, 23.6, 31.16, 41.56], finalMalo: [0, 10.64, 21.12, 34.6] };
  for (const [final, esperados] of Object.entries(cortes)) {
    const juego = arrancar();
    const datos = juego.Juego.datos[final];
    assert.deepEqual([...datos.planos.map(plano => plano.desde)], esperados);
    assert.ok(fs.existsSync(path.join(__dirname, '..', datos.video)), datos.video);
    juego.Juego.intro.empezar({ datos, subtitulos: true, volumen: 70, terminado() {} });
    const video = juego.porId('videoIntro');
    const frase = segundo => {
      video.currentTime = segundo;
      video.lanzar('timeupdate');
      assert.equal(juego.porId('subtituloIntro').hidden, false);
      return juego.porId('subtituloIntro').textContent;
    };
    datos.planos.forEach(({ desde, narrador }, indice) => {
      assert.equal(frase(desde), narrador);
      assert.equal(frase((esperados[indice + 1] ?? desde + 10) - 0.5), narrador);
    });
  }
});

test('CA-6-10 en la Puerta y la Torre las salidas están en los lados aprobados', () => {
  const { escenas } = require('../js/datos/escenas.js');
  const lados = id => Object.fromEntries(escenas[id].salidas.map(({ destino, lado }) => [destino, lado]));
  assert.deepEqual(lados('puerta-justicia'), { 'plaza-nueva': 'derecha', 'torre-vela': 'izquierda', 'patio-leones': 'centro' });
  assert.deepEqual(lados('torre-vela'), { 'puerta-justicia': 'derecha' });
});
