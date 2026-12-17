// Qué música suena en cada momento y en qué orden las sintonías (BANDA-SONORA.md). Sin DOM.
{
  globalThis.Juego ??= {};

  const ruta = nombre => `assets/audio/musica/${nombre}.mp3`;

  const PISTAS = {
    m01: ruta('m01-tema-principal'),
    m03: ruta('m03-la-ciudad-dormida'),
    m04: ruta('m04-los-palacios'),
    m05: ruta('m05-bajo-la-colina'),
    m06: ruta('m06-engranajes-y-pensamientos'),
    m07: ruta('m07-don-leandro'),
    m08: ruta('m08-la-verdad'),
    m09: ruta('m09-la-acusacion'),
    m10: ruta('m10-el-ultimo-engranaje'),
    m11: ruta('m11-el-codigo-del-corazon'),
  };

  const SINTONIAS = {
    s01: ruta('s01-pista-apuntada'),
    s02: ruta('s02-objeto-conseguido'),
    s03: ruta('s03-puzle-resuelto'),
    s04: ruta('s04-prueba-aceptada'),
    s05: ruta('s05-engranaje-perdido'),
    s06: ruta('s06-camino-abierto'),
  };

  const PISTA_DE_ACTO = { 1: 'm03', 2: 'm04', 3: 'm05' };
  // Parte del volumen elegido que se oye: se baja para leer el mapa, oír el tecleo o parar.
  const NIVELES = { normal: 1, dialogo: 0.65, libro: 0.5, pausa: 0.15 };

  // `momento` es lo que se vive sobre la sala: 'leandro', 'revelacion', 'objeciones' (puzle 5) o 'acusacion'.
  function pistaDe({ pantalla, acto, puzle, momento, credibilidad }) {
    if (pantalla === 'pantallaMenu' || pantalla === 'pantallaCreditos') return 'm01';
    // Vídeos y escenas narradas: la música del juego calla.
    if (pantalla === 'pantallaIntro') return null;
    if (puzle) return puzle === 9 ? 'm11' : 'm06';
    if (momento === 'objeciones') return 'm06';
    if (momento === 'acusacion') return credibilidad <= 1 ? 'm10' : 'm09';
    if (momento === 'leandro') return 'm07';
    if (momento === 'revelacion') return 'm08';
    return PISTA_DE_ACTO[acto];
  }

  function nivelDe(situacion, pista) {
    if (situacion.pausa) return NIVELES.pausa;
    if (situacion.pantalla === 'pantallaCuaderno' || situacion.pantalla === 'pantallaMapa') return NIVELES.libro;
    // Solo en los diálogos normales: las conversaciones con pista propia van enteras.
    if (situacion.dialogo && Object.values(PISTA_DE_ACTO).includes(pista)) return NIVELES.dialogo;
    return NIVELES.normal;
  }

  function queSuena(situacion) {
    const pista = pistaDe(situacion);
    return { pista, nivel: nivelDe(situacion, pista) };
  }

  // Segundos de fundido al cambiar de una pista a otra.
  function fundidoEntre(anterior, nueva) {
    if (!nueva) return 0.5;
    return [anterior, nueva].some(pista => pista === 'm06' || pista === 'm11') ? 1 : 2;
  }

  // La sintonía larga (S06) espera a las cortas, que van con lo que se está viendo.
  function encolar(pendientes, id) {
    const larga = pendientes.indexOf('s06');
    return larga < 0 ? [...pendientes, id] : pendientes.toSpliced(larga, 0, id);
  }

  Juego.musica = { PISTAS, SINTONIAS, NIVELES, queSuena, fundidoEntre, encolar };

  if (typeof module !== 'undefined') module.exports = Juego.musica;
}
