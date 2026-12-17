// Estado de ejemplo para ?prueba=puzle4: en el Mirador, con el favor ya hecho a Whitfield.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['puzle4'] = Juego.estado.crearPartida({
    pantalla: 'mirador-san-nicolas',
    lugaresVisitados: ['plaza-nueva', 'carrera-darro', 'taller-aurelio', 'mirador-san-nicolas'],
    inventario: ['llave-inglesa', 'diario-aurelio'],
    pistas: ['horas-fallos', 'horas-whitfield'],
    conversacionesVistas: ['whitfield-1', 'whitfield-1b', 'whitfield-favor'],
    personajes: { whitfield: true },
    engranajes: 3,
    engranajesRecogidos: [2, 3, 4],
  });
}
