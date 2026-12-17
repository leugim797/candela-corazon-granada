// Forma del estado de una partida y de las opciones, y su validación. Sin DOM.
{
  globalThis.Juego ??= {};
  if (typeof require === 'function') require('../datos/lugares.js');

  const NUMEROS_DE_ACTO = ['I', 'II', 'III'];
  const VELOCIDADES_TEXTO = ['lenta', 'normal', 'rapida'];

  // Sube cuando un campo guardado cambie de forma o nombre (y entonces se convierte en convertirPartida).
  const VERSION_PARTIDA = 1;

  // Partida nueva; `cambios` sirve para escribir los estados de ejemplo sin repetir todos los campos.
  function crearPartida(cambios = {}) {
    return {
      version: VERSION_PARTIDA,
      pantalla: 'plaza-nueva',
      acto: 1,
      lugaresVisitados: ['plaza-nueva'],
      inventario: [],
      pistas: [],
      pistasVistas: [],
      conversacionesVistas: [],
      personajes: {},
      puzlesResueltos: [],
      progresoPuzles: {},
      pistasCompradas: {},
      engranajes: 0,
      engranajesRecogidos: [],
      credibilidad: 3,
      notas: '',
      bocetosVistos: [],
      // Solo la partida nueva la pone a true: las anteriores a este campo cargan como ya presentadas.
      presentacionPendiente: false,
      ...cambios,
    };
  }

  const tipoDe = valor => (Array.isArray(valor) ? 'lista' : valor === null ? 'nulo' : typeof valor);

  // Único punto donde pasar datos de versiones anteriores a la forma actual. De momento solo existe la 1.
  function convertirPartida(datos, version) {
    return datos;
  }

  // Devuelve la partida lista para jugar, o null si está corrupta. Lo que falte toma su valor inicial,
  // para que una partida anterior a un campo nuevo no se pierda.
  function restaurarPartida(datos) {
    if (tipoDe(datos) !== 'object') return null;
    const version = Object.hasOwn(datos, 'version') ? datos.version : 1; // sin número es la primera
    if (!Number.isInteger(version) || version < 1 || version > VERSION_PARTIDA) return null;
    const inicial = crearPartida();
    const partida = { ...inicial, ...convertirPartida(datos, version), version: VERSION_PARTIDA };
    const valida = Object.entries(inicial).every(([campo, valor]) => tipoDe(partida[campo]) === tipoDe(valor))
      && Object.hasOwn(Juego.datos.lugares, partida.pantalla)
      && [1, 2, 3].includes(partida.acto);
    return valida ? partida : null;
  }

  function crearOpciones() {
    return {
      volumenMusica: 70,
      volumenEfectos: 80,
      velocidadTexto: 'normal',
      marcasNuevas: true,
      subtitulos: true,
    };
  }

  // Cada opción que no sirva vuelve a su valor por defecto sin arrastrar a las demás.
  function completarOpciones(guardadas) {
    const opciones = crearOpciones();
    for (const [campo, porDefecto] of Object.entries(opciones)) {
      const valor = guardadas?.[campo];
      if (typeof valor === typeof porDefecto) opciones[campo] = valor;
    }
    if (!VELOCIDADES_TEXTO.includes(opciones.velocidadTexto)) opciones.velocidadTexto = 'normal';
    return opciones;
  }

  // "Acto I, Plaza Nueva": lo que se lee en el menú y en la confirmación.
  const nombreDeActo = partida => `Acto ${NUMEROS_DE_ACTO[partida.acto - 1]}`;
  const resumirPartida = partida => `${nombreDeActo(partida)}, ${Juego.datos.lugares[partida.pantalla].nombre}`;

  Juego.estado = { crearPartida, restaurarPartida, crearOpciones, completarOpciones, nombreDeActo, resumirPartida };

  if (typeof module !== 'undefined') module.exports = Juego.estado;
}
