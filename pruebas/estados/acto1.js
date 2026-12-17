// Estado de ejemplo para ?prueba=acto1: a mitad del Acto I, en la Carrera del Darro.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['acto1'] = Juego.estado.crearPartida({
    pantalla: 'carrera-darro',
    lugaresVisitados: ['plaza-nueva', 'carrera-darro'],
    inventario: ['cartel-se-busca', 'llave-inglesa'],
    puzlesResueltos: [1],
    engranajes: 2,
    engranajesRecogidos: [1, 2],
  });
}
