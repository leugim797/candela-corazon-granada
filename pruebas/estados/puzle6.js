// Estado de ejemplo para ?prueba=puzle6: en la Puerta de la Justicia, ya en el Acto II, con el mosaico mirado y
// el dibujo de Whitfield en el cuaderno.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('./acto2.js');

  const acto2 = Juego.estadosPrueba['acto2'];
  Juego.estadosPrueba['puzle6'] = Juego.estado.crearPartida({
    ...acto2,
    pistas: [...acto2.pistas, 'dibujo-mosaico'],
    conversacionesVistas: [...acto2.conversacionesVistas, 'transicion-acto2', 'mosaico-visto', 'whitfield-mosaico'],
  });
}
