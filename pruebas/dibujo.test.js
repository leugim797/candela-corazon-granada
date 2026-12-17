// CA-4-12 en la interfaz: carga los mismos scripts que index.html, con ?prueba=puzle6, sobre el DOM de mentira.
const test = require('node:test');
const assert = require('node:assert');
const { arrancar } = require('./dom-mentira.js');

// Arranca el juego y deja el puzle 6 abierto y a medias.
function abrirMosaico() {
  const { document, porId, Juego } = arrancar({ busqueda: '?prueba=puzle6' });

  // Se apunta la partida que recibe el puzle y cuántas veces se abre.
  const abrir = Juego.puzle.abrir;
  const sesion = { document, porId, aperturas: 0 };
  Juego.puzle.abrir = (partida, id) => {
    sesion.aperturas += 1;
    sesion.partida = partida;
    abrir(partida, id);
  };
  porId('escena').querySelector('[data-zona="mosaico"]').click();
  porId('areaPuzle').querySelector('[data-baldosa="13"]').click();
  return sesion;
}

// Lo que se ve del tablero: cada baldosa con su sitio y su giro.
const tablero = nodo => [nodo.dataset?.baldosa, JSON.stringify(nodo.style),
  ...(nodo.children ?? []).filter(hijo => typeof hijo === 'object').map(tablero)];

const cierres = {
  'con el botón': ({ porId }) => porId('botonCerrarCuaderno').click(),
  'con Escape': ({ document }) => document.teclear('Escape'),
};

for (const [forma, cerrar] of Object.entries(cierres)) {
  test(`CA-4-12 «Ver el dibujo» se cierra ${forma} y se vuelve al puzle con las baldosas igual`, () => {
    const sesion = abrirMosaico();
    const { porId, partida } = sesion;
    const antes = JSON.stringify([partida.progresoPuzles[6], tablero(porId('areaPuzle'))]);
    assert.ok(partida.progresoPuzles[6], 'el giro de partida no se ha apuntado');

    porId('botonDibujo').click();
    assert.strictEqual(porId('pantallaCuaderno').hidden, false);
    assert.ok(porId('detallePista').children.length, 'no se ve el dibujo');

    cerrar(sesion);
    assert.strictEqual(porId('pantallaCuaderno').hidden, true);
    assert.strictEqual(porId('pantallaPuzle').hidden, false);
    assert.strictEqual(sesion.aperturas, 1);
    assert.strictEqual(JSON.stringify([partida.progresoPuzles[6], tablero(porId('areaPuzle'))]), antes);

    // Al reabrir el cuaderno no queda pista elegida, así que el inventario vuelve a verse.
    porId('botonSalirPuzle').click();
    porId('botonCuaderno').click();
    assert.strictEqual(porId('detallePista').children.length, 0);
  });
}
