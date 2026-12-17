// Estado de ejemplo para ?prueba=deduccion-sin-pruebas: ante Leandro con solo señuelos.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['deduccion-sin-pruebas'] = Juego.estado.crearPartida({
    pantalla: 'sala-corazon',
    acto: 3,
    lugaresVisitados: ['plaza-nueva', 'carrera-darro', 'taller-aurelio', 'mirador-san-nicolas', 'puerta-justicia',
      'patio-leones', 'tuneles', 'sala-corazon'],
    inventario: ['cartel-se-busca', 'llave-inglesa', 'diario-aurelio', 'lente'],
    conversacionesVistas: ['transicion-acto3'],
    puzlesResueltos: [1, 2, 4, 5, 6, 7, 8],
    engranajes: 1,
    engranajesRecogidos: [1, 2, 3],
  });
}
