// Estado de ejemplo para ?prueba=puzle7: en el Patio de los Leones, con el puzle 6 resuelto, la inscripción y la
// leyenda de Remedios oídas.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('./puzle6.js');

  const puzle6 = Juego.estadosPrueba['puzle6'];
  Juego.estadosPrueba['puzle7'] = Juego.estado.crearPartida({
    ...puzle6,
    pantalla: 'patio-leones',
    lugaresVisitados: [...puzle6.lugaresVisitados, 'patio-leones'],
    pistas: [...puzle6.pistas, 'inscripcion'],
    conversacionesVistas: [...puzle6.conversacionesVistas, 'remedios-inscripcion', 'remedios-leones'],
    puzlesResueltos: [...puzle6.puzlesResueltos, 6],
  });
}
