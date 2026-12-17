// Estado de ejemplo para ?prueba=puzle3: en el Taller, con la lente y el diario ya enseñado a Quique.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['puzle3'] = Juego.estado.crearPartida({
    pantalla: 'taller-aurelio',
    lugaresVisitados: ['plaza-nueva', 'taller-aurelio'],
    inventario: ['diario-aurelio', 'lente'],
    conversacionesVistas: ['matias-1', 'quique-1', 'quique-2'],
    personajes: { matias: true, quique: true },
    engranajes: 3,
    engranajesRecogidos: [1, 2, 3],
  });
}
