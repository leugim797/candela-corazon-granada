// Estado de ejemplo para ?prueba=nueva: partida recién empezada.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['nueva'] = Juego.estado.crearPartida();
}
