// La acusación: momentos, credibilidad y qué pruebas hay en la lista. Sin DOM.
{
  globalThis.Juego ??= {};
  if (typeof require === 'function') {
    require('../datos/acusacion.js');
    require('../datos/cuaderno.js');
    require('../datos/dialogos.js');
  }

  // Marcas en conversacionesVistas: así los finales sobreviven a una recarga sin campos nuevos en la partida.
  const GANADA = 'acusacion-ganada';
  const PERDIDA = 'acusacion-perdida'; // hasta que se elige cómo seguir
  const FINAL_BUENO_VISTO = 'final-bueno-visto';
  const INVESTIGAR = 'volver-a-investigar';
  const INVESTIGAR_OIDO = 'aurelio-investigar'; // la conversación de Aurelio en js/datos/dialogos.js

  // Lo que se presenta: pistas del cuaderno u objetos del inventario, o null si no se tiene.
  function pruebaDe(partida, id) {
    const { pistas, objetos } = Juego.datos.cuaderno;
    if (partida.pistas.includes(id) && pistas[id]) {
      return { id, nombre: pistas[id].nombre, texto: pistas[id].texto ?? '' };
    }
    if (partida.inventario.includes(id)) {
      return { id, nombre: Juego.datos.ensenables[id].nombre, texto: objetos[id]?.texto ?? '' };
    }
    return null;
  }

  // Siempre empieza de cero: el momento no se guarda, así que recargar vuelve al primero con la credibilidad entera.
  function crearAcusacion(partida) {
    const { credibilidad, lista, momentos, victoria, derrota } = Juego.datos.acusacion;
    const necesarias = momentos.map(momento => momento.prueba);
    let indice = 0;
    partida.credibilidad = credibilidad;

    const momento = () => ({ numero: indice + 1, total: momentos.length, ...momentos[indice] });

    // Las pruebas clave que faltan salen como hueco (null); de los señuelos, solo los que se tengan.
    const pruebas = () => lista
      .map(id => pruebaDe(partida, id) ?? (necesarias.includes(id) ? { id, falta: true } : null))
      .filter(Boolean);

    // Devuelve 'acierto', 'ganada', 'fallo' o 'perdida', con las líneas que tocan.
    function presentar(id) {
      const actual = momentos[indice];
      if (id !== actual.prueba || !pruebaDe(partida, id)) {
        partida.credibilidad -= 1;
        if (partida.credibilidad > 0) return { resultado: 'fallo', lineas: [actual.fallo] };
        partida.conversacionesVistas.push(PERDIDA);
        return { resultado: 'perdida', lineas: [actual.fallo, ...derrota] };
      }
      if (indice < momentos.length - 1) {
        indice += 1;
        return { resultado: 'acierto', lineas: actual.acierto };
      }
      partida.conversacionesVistas.push(GANADA);
      return { resultado: 'ganada', lineas: [...actual.acierto, ...victoria] };
    }

    return { momento, pruebas, presentar };
  }

  // Ganada la acusación, el puzle 9 sale solo en la Sala del Corazón hasta resolverlo.
  const corazonPendiente = partida => partida.acto === 3 && partida.pantalla === 'sala-corazon'
    && partida.conversacionesVistas.includes(GANADA) && !partida.puzlesResueltos.includes(9);

  // 'malo' (falta elegir), 'bueno' (sin ver), 'visto' (juego terminado) o null.
  function finalPendiente({ conversacionesVistas, puzlesResueltos }) {
    if (conversacionesVistas.includes(PERDIDA)) return 'malo';
    if (!puzlesResueltos.includes(9)) return null;
    return conversacionesVistas.includes(FINAL_BUENO_VISTO) ? 'visto' : 'bueno';
  }

  function verFinalBueno(partida) {
    partida.conversacionesVistas.push(FINAL_BUENO_VISTO);
  }

  const quitarMarcas = (partida, ...marcas) => {
    partida.conversacionesVistas = partida.conversacionesVistas.filter(id => !marcas.includes(id));
  };

  const reintentar = partida => quitarMarcas(partida, PERDIDA);

  // Lo que dice Aurelio al volver a investigar sale cada vez que se elige.
  function volverAInvestigar(partida) {
    quitarMarcas(partida, PERDIDA, INVESTIGAR, INVESTIGAR_OIDO);
    partida.conversacionesVistas.push(INVESTIGAR);
  }

  const investigacionPendiente = ({ acto, pantalla, conversacionesVistas }) => acto === 3 && pantalla === 'sala-corazon'
    && conversacionesVistas.includes(INVESTIGAR) && !conversacionesVistas.includes(INVESTIGAR_OIDO);

  Juego.acusacion = { crearAcusacion, corazonPendiente, finalPendiente, verFinalBueno, reintentar, volverAInvestigar,
    investigacionPendiente };

  if (typeof module !== 'undefined') module.exports = Juego.acusacion;
}
