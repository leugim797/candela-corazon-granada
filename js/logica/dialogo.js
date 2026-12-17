// Una conversación: qué dice cada quien, qué opciones hay y qué se apunta. Sin DOM.
{
  globalThis.Juego ??= {};
  if (typeof require === "function") {
    require("../datos/dialogos.js");
    require("./escena.js");
    require("./puzles.js");
  }

  // Elige al azar sin repetir lo último que salió con esa clave (`ultimos` es un Map que guarda quien llama).
  function elegirSinRepetir(lista, clave, ultimos, azar = Math.random) {
    const candidatos =
      lista.length > 1
        ? lista.filter((elemento) => elemento !== ultimos.get(clave))
        : lista;
    const elegido = candidatos[Math.floor(azar() * candidatos.length)];
    ultimos.set(clave, elegido);
    return elegido;
  }

  // Lo oído queda en memoria hasta terminar(): así, al recargar a medias, la conversación empieza de nuevo.
  // Las pistas, objetos y personajes, en cambio, se apuntan en la partida en cuanto salen.
  function crearConversacion(
    partida,
    id,
    ultimos = new Map(),
    azar = Math.random,
  ) {
    const personaje = Juego.datos.personajes[id];
    const oido = new Set(partida.conversacionesVistas);
    const cumple = (condicion) =>
      Juego.escena.cumple(condicion, {
        ...partida,
        conversacionesVistas: [...oido],
      });

    const temasPendientes = () =>
      personaje.temas.filter((tema) => !oido.has(tema.id) && cumple(tema.si));

    // Marca como oído y devuelve las líneas que tocan según lo que ya se sabe.
    function decir({ id: idConversacion, lineas }) {
      const dichas = lineas.filter((linea) => cumple(linea.si));
      if (idConversacion) oido.add(idConversacion);
      return dichas;
    }

    // Al pulsar la figura: algo nuevo; si no, turno de Candela; y si no queda nada, una frase de repaso.
    function empezar() {
      const vuelta = puerta?.objeciones[objecionInicial].vuelta;
      if (vuelta) return vuelta;
      const entrada = personaje.entradas.find(
        (candidata) => !oido.has(candidata.id) && cumple(candidata.si),
      );
      if (entrada) return decir(entrada);
      if (temasPendientes().length) return [];
      const frases = personaje.repaso[partida.acto];
      return frases ? [elegirSinRepetir(frases, id, ultimos, azar)] : [];
    }

    // Lo que Candela tiene para enseñar (pistas y objetos de la partida).
    const ensenables = () =>
      Object.entries(Juego.datos.ensenables)
        .filter(([clave, { lista }]) => partida[lista].includes(clave))
        .map(([clave, { nombre }]) => ({ id: clave, texto: nombre }));

    // Quien puede dar paso a la acusación, mientras esté pendiente.
    const acusacion = () =>
      personaje.acusacion && cumple(personaje.acusacion.si)
        ? personaje.acusacion
        : null;

    function opciones() {
      const pendiente = acusacion();
      return [
        ...temasPendientes().map(({ id: idTema, texto, lupa }) => ({
          tipo: "tema",
          id: idTema,
          texto,
          lupa: Boolean(lupa),
        })),
        ...(cumple(personaje.repites.si)
          ? [{ tipo: "repites", texto: "«¿Me lo repites?»" }]
          : []),
        ...(ensenables().length
          ? [{ tipo: "ensenar", texto: "Enseñar pista u objeto…" }]
          : []),
        ...(pendiente
          ? [{ tipo: "acusar", texto: pendiente.lista.texto }]
          : []),
        // En una escena obligatoria no hay salida hasta completarla.
        ...(personaje.obligatoria && !oido.has(personaje.obligatoria)
          ? []
          : [
              {
                tipo: "adios",
                texto: pendiente ? pendiente.todaviaNo.texto : personaje.adios,
              },
            ]),
      ];
    }

    // Lo que contesta al elegir empezar la acusación o al despedirse (casi nadie dice nada).
    const aceptarAcusacion = () => acusacion().lista.lineas;
    const despedida = () => acusacion()?.todaviaNo.lineas ?? [];

    // True una sola vez: al oír el último tema de la escena obligatoria, que queda apuntada con lo oído.
    function completar() {
      const marca = personaje.obligatoria;
      if (
        !marca ||
        oido.has(marca) ||
        !personaje.temas.every((tema) => oido.has(tema.id))
      )
        return false;
      oido.add(marca);
      return true;
    }

    const elegirTema = (idTema) =>
      decir(temasPendientes().find((tema) => tema.id === idTema));
    const repetir = () => decir(personaje.repites);

    // Lo enseñado va con lo oído: así se guarda solo al terminar y sin campos nuevos en la partida.
    function ensenar(clave) {
      const marca = `${id}-ensenado-${clave}`;
      const variante = personaje.ensenar[clave]?.find((candidata) =>
        cumple(candidata.si),
      );
      const sinReaccion = oido.has(marca)
        ? personaje.yaEnsenado
        : personaje.generica;
      oido.add(marca);
      return decir(variante ?? { lineas: sinReaccion });
    }

    // Apunta lo que da una línea, sin duplicar. Devuelve si la partida ha cambiado.
    function anotar({ da = {} }) {
      let cambiado = false;
      for (const [lista, claves] of Object.entries(da)) {
        for (const clave of claves) {
          if (partida[lista].includes(clave)) continue;
          partida[lista].push(clave);
          cambiado = true;
        }
      }
      return cambiado;
    }

    // Se apunta a quien se ha conocido (para sus fichas del cuaderno).
    function conocer() {
      if (partida.personajes[id]) return false;
      partida.personajes[id] = true;
      return true;
    }

    function terminar() {
      partida.conversacionesVistas = [...oido];
    }

    // Hay quien solo da el alto: tras la entrada no hay turno de Candela.
    const sinTurno = Boolean(personaje.sinTurno) && cumple(personaje.sinTurno);

    // Puzle de diálogo: con todas las pruebas, objeciones en lugar del turno normal.
    const puerta =
      personaje.puerta && cumple(personaje.puerta.si) ? personaje.puerta : null;

    // Se vuelve por la objeción en la que se falló; va en progresoPuzles, así que no hace falta un campo nuevo.
    const fallada = partida.progresoPuzles[5]?.objecion;
    const objecionInicial = puerta?.objeciones[fallada] ? fallada : 0;

    const respuestas = (indice) => [
      ...puerta.objeciones[indice].frases.map((texto, numero) => ({
        tipo: "frase",
        id: `frase-${numero + 1}`,
        texto,
      })),
      { tipo: "ensenar", texto: "Enseñar pista u objeto…" },
    ];

    // `ensenado` es el id de lo que se enseña; con una frase va vacío y siempre falla.
    function responder(indice, ensenado) {
      const { prueba, acierto } = puerta.objeciones[indice];
      // Al fallar, la conversación se acaba y queda apuntado por dónde seguir.
      if (ensenado !== prueba) {
        partida.progresoPuzles[5] = { objecion: indice };
        return {
          acierto: false,
          abierta: false,
          despide: true,
          lineas: puerta.fallo,
        };
      }
      const abierta = indice === puerta.objeciones.length - 1;
      if (abierta) Juego.puzles.abrirAlhambra(partida);
      return { acierto: true, abierta, lineas: acierto };
    }

    return {
      sinTurno,
      puerta: Boolean(puerta),
      objecionInicial,
      respuestas,
      responder,
      aceptarAcusacion,
      despedida,
      empezar,
      opciones,
      ensenables,
      elegirTema,
      repetir,
      ensenar,
      anotar,
      conocer,
      completar,
      terminar,
    };
  }

  // La revelación empieza sola al estar en la Sala del Corazón mientras no se haya completado.
  const revelacionPendiente = (partida) =>
    partida.acto === 3 &&
    partida.pantalla === "sala-corazon" &&
    !partida.conversacionesVistas.includes(
      Juego.datos.personajes.aurelio.obligatoria,
    );

  // "Desdeñoso" → assets/retratos/leandro-desdenoso.webp (nombres de archivo sin tildes ni eñes).
  function rutaRetrato(quien, expresion) {
    const sinTildes = expresion
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
    return `assets/retratos/${quien}-${sinTildes}.webp`;
  }

  // Reparte las respuestas en páginas. La última es la salida y se repite en todas.
  function paginar(opciones, porPagina = 6) {
    if (opciones.length <= porPagina) return [opciones];
    const salida = opciones.at(-1);
    const resto = opciones.slice(0, -1);
    const porHoja = porPagina - 1;
    return Array.from(
      { length: Math.ceil(resto.length / porHoja) },
      (_, pagina) => [
        ...resto.slice(pagina * porHoja, (pagina + 1) * porHoja),
        salida,
      ],
    );
  }

  Juego.dialogo = {
    crearConversacion,
    elegirSinRepetir,
    rutaRetrato,
    paginar,
    revelacionPendiente,
  };

  if (typeof module !== "undefined") module.exports = Juego.dialogo;
}
