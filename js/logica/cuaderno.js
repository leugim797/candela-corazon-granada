// Qué enseñan el cuaderno y el mapa según la partida. Sin DOM.
{
  globalThis.Juego ??= {};
  if (typeof require === 'function') {
    require('../datos/cuaderno.js');
    require('../datos/dialogos.js');
    require('./escena.js');
  }

  // Las pistas apuntadas, en el orden en que se consiguieron; "nueva" hasta que se mira.
  function listarPistas(partida) {
    return partida.pistas.filter(id => Juego.datos.cuaderno.pistas[id]).map(id => ({
      id, ...Juego.datos.cuaderno.pistas[id], nueva: !partida.pistasVistas.includes(id),
    }));
  }

  // Objetos y pistas de la partida que tienen nombre: de aquí sale qué se acaba de conseguir. Las horas sueltas
  // y sus correcciones no tienen ficha propia, así que no cuentan.
  function listarLogros(partida) {
    const { pistas, objetos } = Juego.datos.cuaderno;
    return [
      ...partida.inventario.filter(id => objetos[id]).map(id => ({ id, esObjeto: true, ...objetos[id] })),
      ...partida.pistas.filter(id => pistas[id]).map(id => ({ id, ...pistas[id] })),
    ];
  }

  // Devuelve si ha cambiado algo (para guardar).
  function mirarPista(partida, id) {
    if (partida.pistasVistas.includes(id)) return false;
    partida.pistasVistas.push(id);
    return true;
  }

  // "Horas de los fallos": cada fuente oída suma las suyas y la corrección pisa la del periódico.
  function horasApuntadas(partida) {
    const oidas = Object.entries(Juego.datos.cuaderno.horas).filter(([id]) => partida.pistas.includes(id));
    return {
      lugares: Object.entries(Object.assign({}, ...oidas.map(([, { lugares }]) => lugares))),
      donde: oidas.map(([, { donde }]) => donde),
    };
  }

  // Candela, Aurelio y después los conocidos en el orden en que se conocieron, con su nota al día.
  function listarFichas(partida) {
    const { fichas } = Juego.datos.cuaderno;
    const conocidos = Object.keys(partida.personajes).filter(id => partida.personajes[id] && fichas[id]);
    const ids = [...new Set(['candela', 'aurelio', ...conocidos])];
    const cumple = condicion => Juego.escena.cumple(condicion, partida);
    return ids.map(id => {
      const { nombre, quien, nota, cambios, donde } = fichas[id];
      return {
        id, nombre, nota,
        boceto: `assets/cuaderno/boceto-${id}.webp`,
        // Candela está donde esté la jugadora.
        donde: donde ? donde[partida.acto] : Juego.datos.lugares[partida.pantalla].nombre,
        quien: typeof quien === 'string' ? { texto: quien }
          : cumple(quien.si) ? { tachado: quien.antes, texto: quien.despues } : { texto: quien.antes },
        // Antes de cumplirse la condición se lee la frase de partida, si la hay.
        cambios: cambios.flatMap(({ tachado, nuevo, si }) => {
          if (cumple(si)) return [{ tachado, texto: nuevo }];
          return tachado ? [{ texto: tachado }] : [];
        }),
      };
    });
  }

  // Algo nuevo (F21): alguien con diálogo pendiente o un objeto sin recoger.
  function hayAlgoNuevo(partida, lugar) {
    const { figuras, zonas } = Juego.escena.verEscena({ ...partida, pantalla: lugar });
    const pendiente = lista => lista.some(dialogo => !partida.conversacionesVistas.includes(dialogo.id)
      && Juego.escena.cumple(dialogo.si, partida));
    return zonas.some(zona => zona.recoge?.objeto && !partida.inventario.includes(zona.recoge.objeto))
      || figuras.some(({ id }) => {
        const personaje = Juego.datos.personajes[id];
        return Boolean(personaje) && (pendiente(personaje.entradas.filter(entrada => entrada.id)) || pendiente(personaje.temas));
      });
  }

  // Los sitios que se ven en el mapa: los visitados y, en el Acto I, la Alhambra cerrada.
  function verMapa(partida, marcasNuevas = true) {
    const subsuelo = partida.puzlesResueltos.includes(7);
    const chinchetas = Object.entries(Juego.datos.chinchetas).flatMap(([id, { x, y, alhambra, subsuelo: oculto }]) => {
      const cerrado = Boolean(alhambra) && partida.acto === 1;
      const aqui = partida.pantalla === id;
      if (oculto && !subsuelo) return [];
      // La Alhambra se ve siempre: cerrada en el Acto I y, abierta la puerta, ya se puede viajar.
      if (!alhambra && !aqui && !partida.lugaresVisitados.includes(id)) return [];
      return [{ id, x, y, cerrado, aqui, nuevo: marcasNuevas && !cerrado && !aqui && hayAlgoNuevo(partida, id) }];
    });
    return { fondo: `assets/interfaz/mapa${subsuelo ? '-subsuelo' : ''}.webp`, chinchetas };
  }

  const puedeViajar = (partida, destino) =>
    verMapa(partida).chinchetas.some(chincheta => chincheta.id === destino && !chincheta.cerrado && !chincheta.aqui);

  Juego.cuaderno = { listarLogros, listarPistas,mirarPista, horasApuntadas, listarFichas, verMapa, puedeViajar };

  if (typeof module !== 'undefined') module.exports = Juego.cuaderno;
}
