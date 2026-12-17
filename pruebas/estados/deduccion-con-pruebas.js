// Estado de ejemplo para ?prueba=deduccion-con-pruebas: ante Leandro con las tres pruebas correctas.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['deduccion-con-pruebas'] = Juego.estado.crearPartida({
    pantalla: 'sala-corazon',
    acto: 3,
    lugaresVisitados: ['plaza-nueva', 'carrera-darro', 'taller-aurelio', 'mirador-san-nicolas', 'puerta-justicia',
      'patio-leones', 'torre-vela', 'tuneles', 'sala-corazon'],
    inventario: ['cartel-se-busca', 'llave-inglesa', 'diario-aurelio', 'lente'],
    pistas: ['mentira-alcalde', 'orden-presion-maxima', 'testimonio-joaquin'],
    conversacionesVistas: ['transicion-acto3'],
    puzlesResueltos: [1, 2, 3, 4, 5, 6, 7, 8],
    engranajes: 4,
    engranajesRecogidos: [1, 2, 3, 4, 5, 6, 7],
  });
}
