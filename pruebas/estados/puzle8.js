// Estado de ejemplo para ?prueba=puzle8: en los túneles, ya en el Acto III, con La mentira del alcalde y sin el
// Testimonio de Joaquín.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('./puzle7.js');

  const puzle7 = Juego.estadosPrueba['puzle7'];
  Juego.estadosPrueba['puzle8'] = Juego.estado.crearPartida({
    ...puzle7,
    pantalla: 'tuneles',
    acto: 3,
    lugaresVisitados: [...puzle7.lugaresVisitados, 'tuneles'],
    pistas: [...new Set([...puzle7.pistas, 'mentira-alcalde'])],
    conversacionesVistas: [...puzle7.conversacionesVistas, 'transicion-acto2', 'transicion-acto3'],
    puzlesResueltos: [...puzle7.puzlesResueltos, 7],
  });
}
