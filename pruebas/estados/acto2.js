// Estado de ejemplo para ?prueba=acto2: justo tras el puzle 5, en la Puerta de la Justicia, con todo lo del
// Acto I. La transición aún no se ha visto, así que se entra por ella.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['acto2'] = Juego.estado.crearPartida({
    pantalla: 'puerta-justicia',
    acto: 2,
    lugaresVisitados: ['plaza-nueva', 'carrera-darro', 'taller-aurelio', 'mirador-san-nicolas', 'puerta-justicia'],
    inventario: ['cartel-se-busca', 'periodico', 'lente', 'llave-inglesa', 'diario-aurelio'],
    pistas: ['horas-fallos', 'horas-matias', 'horas-periodico', 'horas-carrera-corregida', 'mentira-alcalde',
      'horas-quique', 'horas-whitfield', 'estrella', 'orden-presion-maxima', 'ritmo', 'vapor-nocturno'],
    conversacionesVistas: ['matias-1', 'matias-1a', 'matias-1b', 'matias-farola', 'matias-lente', 'leandro-discurso',
      'rosario-1', 'rosario-1b', 'rosario-mentira', 'quique-1', 'quique-1b', 'quique-1c', 'quique-2',
      'whitfield-1', 'whitfield-1b', 'whitfield-favor', 'whitfield-3'],
    personajes: { matias: true, leandro: true, rosario: true, quique: true, whitfield: true, remedios: true },
    puzlesResueltos: [1, 2, 3, 4, 5],
    engranajes: 3,
    engranajesRecogidos: [1, 2, 3, 4],
  });
}
