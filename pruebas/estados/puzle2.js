// Estado de ejemplo para ?prueba=puzle2: en el Taller, con todas las horas y la del periódico aún sin corregir.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['puzle2'] = Juego.estado.crearPartida({
    pantalla: 'taller-aurelio',
    lugaresVisitados: ['plaza-nueva', 'carrera-darro', 'taller-aurelio', 'mirador-san-nicolas'],
    inventario: ['periodico'],
    pistas: ['horas-fallos', 'horas-matias', 'horas-periodico', 'horas-quique', 'horas-whitfield'],
    conversacionesVistas: ['matias-1', 'rosario-1', 'quique-1', 'whitfield-1'],
    personajes: { matias: true, rosario: true, quique: true, whitfield: true },
    engranajes: 3,
    engranajesRecogidos: [1, 2, 3],
  });
}
