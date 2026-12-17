'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { crearPartida } = require('../js/logica/estado.js');
const { verEscena, viajar, recoger } = require('../js/logica/escena.js');
const { crearConversacion, rutaRetrato } = require('../js/logica/dialogo.js');
const { verMapa, puedeViajar, listarFichas } = require('../js/logica/cuaderno.js');
const { crearAlmacenMemoria, crearGuardado } = require('../js/logica/guardado.js');
const puzles = require('../js/logica/puzles.js');
const { personajes } = require('../js/datos/dialogos.js');

const { telescopio } = puzles;
const PRUEBAS = ['vapor-nocturno', 'diario-aurelio', 'estrella'];

function apuntar(partida, orientacion, enfoque, hora) {
  for (const [mando, valor] of Object.entries({ orientacion, enfoque, hora })) telescopio.mover(partida, mando, valor);
}

const conPruebas = () => crearPartida({ pantalla: 'puerta-justicia', inventario: ['diario-aurelio'],
  pistas: ['vapor-nocturno', 'estrella'] });

test('CA-3-06 solo con la torre centrada, enfocada y a las 23:15 se ven los destellos', () => {
  const partida = crearPartida();
  let conDestellos = 0;
  const { orientacion, enfoque, hora } = telescopio.MANDOS;
  for (let o = 0; o <= orientacion.max; o += 1) {
    for (let e = 0; e <= enfoque.max; e += 1) {
      for (let h = 0; h <= hora.max; h += 1) {
        apuntar(partida, o, e, h);
        if (telescopio.estado(partida) !== 'destellos') {
          assert.equal(telescopio.anotarDestellos(partida), false);
          continue;
        }
        conDestellos += 1;
        assert.equal(telescopio.horaDe(h), '23:15');
      }
    }
  }
  assert.equal(conDestellos, 1);
  assert.deepEqual(partida.puzlesResueltos, []);
  apuntar(partida, orientacion.solucion, enfoque.solucion, 0);
  assert.equal(telescopio.estado(partida), 'a-oscuras');
  apuntar(partida, orientacion.solucion, enfoque.solucion, hora.solucion);
  assert.equal(telescopio.anotarDestellos(partida), true);
  assert.deepEqual(partida.puzlesResueltos, [4]);
  assert.deepEqual(partida.pistas, ['ritmo', 'vapor-nocturno']);
  assert.equal(telescopio.horaDe(hora.max), '00:00');
});

test('CA-3-07 sin alguna de las tres pruebas Remedios da el alto y despide', () => {
  for (const falta of PRUEBAS) {
    const partida = conPruebas();
    partida.pistas = partida.pistas.filter(id => id !== falta);
    partida.inventario = partida.inventario.filter(id => id !== falta);
    const conversacion = crearConversacion(partida, 'remedios');
    assert.equal(conversacion.puerta, false, falta);
    assert.equal(conversacion.sinTurno, true);
    assert.equal(conversacion.empezar().length, 1);
  }
});

test('CA-3-07 una mala elección falla sin penalización y acertando las tres se pasa al Acto II', () => {
  const partida = conPruebas();
  const antes = structuredClone(partida);
  const conversacion = crearConversacion(partida, 'remedios');
  assert.equal(conversacion.puerta, true);
  for (let indice = 0; indice < PRUEBAS.length; indice += 1) {
    assert.equal(conversacion.respuestas(indice).length, 4);
    for (const mala of [undefined, ...PRUEBAS.filter((_, otra) => otra !== indice)]) {
      const { acierto, lineas } = conversacion.responder(indice, mala);
      assert.equal(acierto, false);
      assert.match(lineas[0].texto, /Vuelve cuando tengas algo mejor/);
    }
  }
  // Lo único que queda apuntado es la objeción en la que se falló por última vez.
  assert.deepEqual(partida, { ...antes, progresoPuzles: { ...antes.progresoPuzles, 5: { objecion: 2 } } });
  const abiertas =PRUEBAS.map((prueba, indice) => conversacion.responder(indice, prueba).abierta);
  assert.deepEqual(abiertas, [false, false, true]);
  assert.equal(partida.acto, 2);
  assert.deepEqual(partida.puzlesResueltos, [5]);
  assert.ok(verEscena(partida).figuras.some(figura => figura.id === 'remedios'));
  for (const destino of ['patio-leones', 'torre-vela']) assert.equal(puedeViajar(partida, destino), true, destino);
  assert.ok(verMapa(partida).chinchetas.every(chincheta => !chincheta.cerrado));
  const ficha = listarFichas({ ...partida, personajes: { remedios: true } }).find(({ id }) => id === 'remedios');
  assert.equal(ficha.cambios[0].texto, 'No deja pasar a nadie… sin buenas razones.');

  const guardado = crearGuardado(crearAlmacenMemoria());
  guardado.guardarPartida(partida);
  assert.equal(guardado.cargarPartida().acto, 2);
  // En el Acto II se puede hablar con quien sigue en su sitio sin que nada falle.
  for (const id of ['matias', 'rosario', 'quique', 'whitfield']) {
    const charla = crearConversacion(partida, id);
    assert.doesNotThrow(() => [charla.empezar(), charla.opciones()], id);
  }
});

test('CA-3-07 fallar en la objeción 2 o 3 despide y al volver se sigue en la objeción fallada', () => {
  for (const fallida of [1, 2]) {
    const partida = conPruebas();
    const antes = structuredClone(partida);
    const conversacion = crearConversacion(partida, 'remedios');
    conversacion.empezar();
    for (let indice = 0; indice < fallida; indice += 1) {
      assert.ok(!conversacion.responder(indice, PRUEBAS[indice]).despide);
    }
    assert.equal(conversacion.responder(fallida).despide, true);
    conversacion.terminar();
    assert.deepEqual(partida, { ...antes, progresoPuzles: { ...antes.progresoPuzles, 5: { objecion: fallida } } });

    const otra = crearConversacion(partida, 'remedios');
    assert.equal(otra.puerta, true);
    assert.equal(otra.objecionInicial, fallida);
    assert.match(otra.empezar()[0].texto, /^¿Tú otra vez\?/);
    assert.equal(otra.responder(fallida, PRUEBAS[fallida]).acierto, true);
  }
});

test('las líneas del puzle 5 están en el guion y tienen retrato', () => {
  const raiz = path.join(__dirname, '..');
  const guion = fs.readFileSync(path.join(raiz, 'GUION-DIALOGOS.md'), 'utf8');
  const { fallo, objeciones } = personajes.remedios.puerta;
  for (const { quien, expresion, texto } of [...fallo, ...objeciones.flatMap(objecion => objecion.acierto)]) {
    const nombre = quien === 'candela' ? 'Candela' : 'Remedios';
    assert.ok(guion.includes(`**${nombre}** · *${expresion}* — «${texto}»`), texto);
    assert.ok(fs.existsSync(path.join(raiz, rutaRetrato(quien, expresion))), rutaRetrato(quien, expresion));
  }
  for (const frase of objeciones.flatMap(objecion => objecion.frases)) assert.ok(guion.includes(frase), frase);
});

test('CA-3-08 el Acto I se completa entero desde una partida nueva', () => {
  const partida = crearPartida();
  const ir = destino => {
    assert.ok(puedeViajar(partida, destino) || verEscena(partida).salidas.some(salida => salida.destino === destino),
      `no se puede ir a ${destino}`);
    viajar(partida, destino);
  };
  const zona = id => {
    const encontrada = verEscena(partida).zonas.find(candidata => candidata.id === id);
    assert.ok(encontrada, `no está la zona ${id} en ${partida.pantalla}`);
    recoger(partida, encontrada);
    return encontrada;
  };
  const hablar = (id, ...temas) => {
    const conversacion = crearConversacion(partida, id);
    const oir = lineas => lineas.forEach(linea => conversacion.anotar(linea));
    oir(conversacion.empezar());
    for (const tema of temas) oir(conversacion.elegirTema(tema));
    conversacion.terminar();
  };

  hablar('matias', 'matias-1b');
  assert.equal(zona('farola').puzle, 1);
  for (const [pieza, hueco] of [['grande', 'arriba-1'], ['pequena-1', 'arriba-2']]) puzles.farola.colocar(partida, pieza, hueco);
  assert.equal(puzles.farola.comprobar(partida), 'resuelto');
  hablar('rosario', 'rosario-1b');
  ir('carrera-darro');
  zona('llave-inglesa');
  ir('taller-aurelio');
  zona('diario');
  hablar('quique', 'quique-1a', 'quique-1b', 'quique-1c', 'quique-2');
  ir('mirador-san-nicolas');
  hablar('whitfield', 'whitfield-1b', 'whitfield-1c', 'whitfield-favor');
  // La hora corregida de la Carrera la da Rosario.
  ir('plaza-nueva');
  hablar('rosario', 'rosario-mentira');
  assert.ok(partida.pistas.includes('mentira-alcalde'));
  ir('carrera-darro');
  ir('taller-aurelio');
  assert.equal(zona('plano').puzle, 2);
  for (const lugar of puzles.mapa.solucion()) puzles.mapa.unir(partida, lugar);
  assert.equal(puzles.mapa.comprobar(partida), 'resuelto');
  ir('mirador-san-nicolas');
  assert.equal(zona('telescopio').puzle, 4);
  apuntar(partida, 4, 5, 5);
  assert.equal(telescopio.anotarDestellos(partida), true);
  assert.equal(zona('telescopio').puzle, undefined);
  ir('plaza-nueva');
  ir('puerta-justicia');
  const puerta = crearConversacion(partida, 'remedios');
  assert.equal(puerta.puerta, true);
  PRUEBAS.forEach((prueba, indice) => {
    assert.ok(puerta.ensenables().some(cosa => cosa.id === prueba), prueba);
    assert.equal(puerta.responder(indice, prueba).acierto, true);
  });
  assert.equal(partida.acto, 2);
  ir('torre-vela');
});
