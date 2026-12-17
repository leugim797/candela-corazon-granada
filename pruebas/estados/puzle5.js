// Estado de ejemplo para ?prueba=puzle5: ante la Puerta de la Justicia con las tres pruebas.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['puzle5'] = Juego.estado.crearPartida({
    pantalla: 'puerta-justicia',
    lugaresVisitados: ['plaza-nueva', 'carrera-darro', 'taller-aurelio', 'mirador-san-nicolas', 'puerta-justicia'],
    inventario: ['cartel-se-busca', 'llave-inglesa', 'diario-aurelio'],
    pistas: ['horas-fallos', 'estrella', 'ritmo', 'vapor-nocturno'],
    conversacionesVistas: ['whitfield-favor'],
    puzlesResueltos: [1, 2, 3, 4],
    engranajes: 3,
    engranajesRecogidos: [1, 2, 3, 4],
  });
}
