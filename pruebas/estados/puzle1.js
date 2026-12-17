// Estado de ejemplo para ?prueba=puzle1: Matías ya ha explicado las farolas; hay 2 engranajes para pistas.
{
  globalThis.Juego ??= {};
  Juego.estadosPrueba ??= {};
  if (typeof require === 'function') require('../../js/logica/estado.js');

  Juego.estadosPrueba['puzle1'] = Juego.estado.crearPartida({
    inventario: ['cartel-se-busca'],
    conversacionesVistas: ['matias-1', 'matias-1b'],
    personajes: { matias: true },
    engranajes: 2,
    engranajesRecogidos: [1],
  });
}
