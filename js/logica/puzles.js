// Reglas comunes de los puzles (pistas, progreso, resuelto) y las del puzle 1. Sin DOM.
{
  globalThis.Juego ??= {};
  if (typeof require === 'function') {
    require('../datos/cuaderno.js');
    require('../datos/puzles.js');
  }

  const PISTAS_POR_PUZLE = 3;
  const PRECIO_PISTA = 1;

  const pistasCompradas = (partida, idPuzle) => partida.pistasCompradas[idPuzle] ?? 0;

  // Las pistas se compran en orden. Devuelve false si no queda ninguna o no hay engranajes.
  function comprarPista(partida, idPuzle) {
    const compradas = pistasCompradas(partida, idPuzle);
    if (compradas >= PISTAS_POR_PUZLE || partida.engranajes < PRECIO_PISTA) return false;
    partida.engranajes -= PRECIO_PISTA;
    partida.pistasCompradas[idPuzle] = compradas + 1;
    return true;
  }

  // Reiniciar borra lo colocado, nunca las pistas ya pagadas.
  function reiniciar(partida, idPuzle) {
    delete partida.progresoPuzles[idPuzle];
  }

  function resolver(partida, idPuzle) {
    if (!partida.puzlesResueltos.includes(idPuzle)) partida.puzlesResueltos.push(idPuzle);
  }

  // Puzle 1: cada hueco solo admite su tamaño. La pieza mediana está rota y no tiene hueco.
  const PIEZAS = { grande: 'grande', 'pequena-1': 'pequena', 'pequena-2': 'pequena', rota: 'mediana' };
  const HUECOS = {
    'arriba-1': 'grande', 'arriba-2': 'pequena',
    'abajo-1': 'pequena', 'abajo-2': 'grande', 'abajo-3': 'pequena',
  };
  // Huecos de cada camino, en orden desde el motor hasta la farola.
  const CAMINOS = { arriba: ['arriba-1', 'arriba-2'], abajo: ['abajo-1', 'abajo-2', 'abajo-3'] };

  // Lo colocado: { hueco: pieza }. Se descarta lo que no encaje, por si el guardado está tocado.
  function huecosDe(partida) {
    const guardados = partida.progresoPuzles[1]?.huecos ?? {};
    const usadas = new Set();
    return Object.fromEntries(Object.entries(guardados).filter(([hueco, pieza]) => {
      const vale = Object.hasOwn(HUECOS, hueco) && HUECOS[hueco] === PIEZAS[pieza] && !usadas.has(pieza);
      usadas.add(pieza);
      return vale;
    }));
  }

  // Mueve la pieza al hueco (lo que hubiera vuelve a la bandeja). Devuelve 'colocada', 'rota' o 'no-cabe'.
  function colocar(partida, idPieza, idHueco) {
    if (idPieza === 'rota') return 'rota';
    if (PIEZAS[idPieza] !== HUECOS[idHueco]) return 'no-cabe';
    const huecos = huecosDe(partida);
    quitarPieza(huecos, idPieza);
    huecos[idHueco] = idPieza;
    partida.progresoPuzles[1] = { huecos };
    return 'colocada';
  }

  function quitarPieza(huecos, idPieza) {
    for (const [hueco, pieza] of Object.entries(huecos)) if (pieza === idPieza) delete huecos[hueco];
  }

  function quitar(partida, idPieza) {
    const huecos = huecosDe(partida);
    quitarPieza(huecos, idPieza);
    partida.progresoPuzles[1] = { huecos };
  }

  // Sentido de giro de lo que mueve el motor (1 horario, -1 antihorario): cada engranaje invierte al anterior.
  // `farola` es 0 si ningún camino llega hasta ella.
  function giros(huecos) {
    const sentidos = { motor: 1, farola: 0 };
    for (const camino of Object.values(CAMINOS)) {
      let sentido = 1;
      const completo = camino.every(hueco => {
        if (!huecos[hueco]) return false;
        sentido = -sentido;
        sentidos[hueco] = sentido;
        return true;
      });
      if (completo) sentidos.farola = -sentido;
    }
    return sentidos;
  }

  // La farola se enciende si gira al contrario que el motor; si gira igual, chispazo.
  function comprobarFarola(partida) {
    const { motor, farola } = giros(huecosDe(partida));
    if (!farola) return 'incompleto';
    if (farola === motor) return 'chispazo';
    resolver(partida, 1);
    return 'resuelto';
  }

  // La recompensa de un puzle que es una pista del cuaderno.
  function apuntarPista(partida, idPista) {
    if (!partida.pistas.includes(idPista)) partida.pistas.push(idPista);
  }

  // Puzle 2: el trazo es la lista de lugares unidos, sin repetir (se limpia por si el guardado está tocado).
  function trazoDe(partida) {
    const { lugares } = Juego.datos.puzles[2];
    const guardado = partida.progresoPuzles[2]?.trazo;
    return Array.isArray(guardado) ? [...new Set(guardado)].filter(lugar => lugares.includes(lugar)) : [];
  }

  function unir(partida, lugar) {
    const trazo = trazoDe(partida);
    if (trazo.includes(lugar) || !Juego.datos.puzles[2].lugares.includes(lugar)) return false;
    partida.progresoPuzles[2] = { trazo: [...trazo, lugar] };
    return true;
  }

  // La solución sale de las horas reales del cuaderno: la corrección, que va al final, pisa la del periódico.
  function solucionMapa() {
    const reales = Object.assign({}, ...Object.values(Juego.datos.cuaderno.horas).map(fuente => fuente.lugares));
    return [...Juego.datos.puzles[2].lugares].sort((uno, otro) => reales[uno].localeCompare(reales[otro]));
  }

  function comprobarMapa(partida) {
    const trazo = trazoDe(partida);
    const solucion = solucionMapa();
    if (trazo.length < solucion.length) return 'incompleto';
    if (trazo.some((lugar, orden) => lugar !== solucion[orden])) return 'sin-forma';
    resolver(partida, 2);
    apuntarPista(partida, 'estrella');
    return 'resuelto';
  }

  // Puzle 3: el reloj empieza parado a las 3:45 y se abre a las 10:00.
  const HORA_PARADA = { hora: 3, minutos: 45 };
  const CUARTOS = [0, 15, 30, 45];

  function horaDe(partida) {
    const { hora, minutos } = partida.progresoPuzles[3] ?? {};
    const vale = Number.isInteger(hora) && hora >= 1 && hora <= 12 && CUARTOS.includes(minutos);
    return vale ? { hora, minutos } : { ...HORA_PARADA };
  }

  // Da la vuelta a la esfera: 0 es las 12 y 13 es la 1; los minutos no arrastran a la hora.
  function ponerHora(partida, hora, minutos) {
    partida.progresoPuzles[3] = { hora: ((hora + 11) % 12) + 1, minutos: (minutos + 60) % 60 };
  }

  function comprobarReloj(partida) {
    const { hora, minutos } = horaDe(partida);
    if (hora !== 10 || minutos !== 0) return 'cerrado';
    resolver(partida, 3);
    apuntarPista(partida, 'orden-presion-maxima');
    return 'resuelto';
  }

  // Puzle 4: cada mando va por pasos. El enfoque es nítido en su solución y la hora 5 son las 23:15.
  const MANDOS = {
    orientacion: { max: 23, inicial: 12, solucion: 4 },
    enfoque: { max: 8, inicial: 1, solucion: 5 },
    hora: { max: 8, inicial: 0, solucion: 5 },
  };
  // Lo que queda en el centro de la vista, en px de la imagen: en la solución, la torre del espejo.
  const centroDe = orientacion => 297 + 100 * orientacion;
  const desenfoqueDe = enfoque => Math.abs(enfoque - MANDOS.enfoque.solucion);

  // De las 22:00 a las 00:00, de cuarto en cuarto.
  function horaDeObservacion(paso) {
    const minutos = 22 * 60 + paso * 15;
    const conCero = numero => String(numero).padStart(2, '0');
    return `${conCero(Math.floor(minutos / 60) % 24)}:${conCero(minutos % 60)}`;
  }

  function mandosDe(partida) {
    return Object.fromEntries(Object.entries(MANDOS).map(([mando, { max, inicial }]) => {
      const valor = partida.progresoPuzles[4]?.[mando];
      return [mando, Number.isInteger(valor) && valor >= 0 && valor <= max ? valor : inicial];
    }));
  }

  function moverMando(partida, mando, valor) {
    const mandos = mandosDe(partida);
    mandos[mando] = Math.min(MANDOS[mando].max, Math.max(0, valor));
    partida.progresoPuzles[4] = mandos;
  }

  // 'destellos' solo con la torre centrada, enfocada y a su hora; a otra hora, 'a-oscuras'.
  function estadoTelescopio(partida) {
    const mandos = mandosDe(partida);
    const bien = mando => mandos[mando] === MANDOS[mando].solucion;
    if (!bien('orientacion') || !bien('enfoque')) return 'buscando';
    return bien('hora') ? 'destellos' : 'a-oscuras';
  }

  // Se llama al ver un ciclo entero de destellos.
  function anotarDestellos(partida) {
    if (estadoTelescopio(partida) !== 'destellos') return false;
    resolver(partida, 4);
    apuntarPista(partida, 'ritmo');
    apuntarPista(partida, 'vapor-nocturno');
    return true;
  }

  // Puzle 5 (es una conversación): convencer a Remedios abre la Alhambra.
  function abrirAlhambra(partida) {
    resolver(partida, 5);
    partida.acto = 2;
  }

  // Puzle 6: cada baldosa se llama como su hueco (fila y columna). Faltan cinco y hay tres giradas;
  // los giros son en grados, en sentido horario desde la solución.
  const FILAS = ['1', '2', '3', '4'];
  const SITIOS = FILAS.flatMap(fila => FILAS.map(columna => fila + columna));
  // En el orden de la bandeja.
  const SUELTAS = ['33', 'ajena-izq', '12', '42', '24', 'ajena-der', '21'];
  const HUECOS_LIBRES = SITIOS.filter(sitio => SUELTAS.includes(sitio));
  const FIJAS = SITIOS.filter(sitio => !SUELTAS.includes(sitio));
  const GIROS_INICIALES = { 13: 180, 31: 90, 43: 270 };
  // Sin trozo de línea: se ve bien de cualquier manera.
  const DA_IGUAL_EL_GIRO = ['14'];

  // Lo colocado por el jugador: { hueco: baldosa }. Se descarta lo que no cuadre, por si el guardado está tocado.
  function colocadasDe(partida) {
    const guardadas = partida.progresoPuzles[6]?.huecos ?? {};
    const usadas = new Set();
    return Object.fromEntries(Object.entries(guardadas).filter(([hueco, baldosa]) => {
      const vale = HUECOS_LIBRES.includes(hueco) && SUELTAS.includes(baldosa) && !usadas.has(baldosa);
      usadas.add(baldosa);
      return vale;
    }));
  }

  function giroDe(partida, baldosa) {
    const giro = partida.progresoPuzles[6]?.giros?.[baldosa];
    return [0, 90, 180, 270].includes(giro) ? giro : GIROS_INICIALES[baldosa] ?? 0;
  }

  function guardarMosaico(partida, huecos, giros = partida.progresoPuzles[6]?.giros ?? {}) {
    partida.progresoPuzles[6] = { huecos, giros };
  }

  function girarBaldosa(partida, baldosa) {
    if (!SUELTAS.includes(baldosa) && !FIJAS.includes(baldosa)) return;
    const giros = { ...partida.progresoPuzles[6]?.giros, [baldosa]: (giroDe(partida, baldosa) + 90) % 360 };
    guardarMosaico(partida, colocadasDe(partida), giros);
  }

  // `hueco` vacío devuelve la baldosa a la bandeja; la que ocupara el hueco vuelve también a ella.
  function moverBaldosa(partida, baldosa, hueco) {
    if (!SUELTAS.includes(baldosa) || (hueco && !HUECOS_LIBRES.includes(hueco))) return false;
    const huecos = colocadasDe(partida);
    quitarPieza(huecos, baldosa);
    if (hueco) huecos[hueco] = baldosa;
    guardarMosaico(partida, huecos);
    return true;
  }

  // Las que venían puestas y siguen mal giradas (lo que señala la tercera pista).
  const malGiradas = partida => FIJAS.filter(baldosa => !DA_IGUAL_EL_GIRO.includes(baldosa) && giroDe(partida, baldosa));

  function comprobarMosaico(partida) {
    const huecos = colocadasDe(partida);
    if (HUECOS_LIBRES.some(hueco => !huecos[hueco])) return 'incompleto';
    const enSuSitio = HUECOS_LIBRES.every(hueco => huecos[hueco] === hueco && !giroDe(partida, hueco));
    if (!enSuSitio || malGiradas(partida).length) return 'cortada';
    resolver(partida, 6);
    return 'resuelto';
  }

  // Puzle 7: los leones son las horas de un reloj y este es el orden que marca la torre.
  const ORDEN_LEONES = [12, 3, 7, 10, 1, 6];

  // Los despiertos son siempre el principio de la solución; otra cosa es un guardado tocado y se descarta.
  function despiertosDe(partida) {
    const guardados = partida.progresoPuzles[7]?.leones;
    const vale = Array.isArray(guardados) && guardados.every((hora, orden) => hora === ORDEN_LEONES[orden]);
    return vale ? [...guardados] : [];
  }

  // Devuelve 'despierto', 'apagados' (fuera de orden, se apagan todos) o 'resuelto'.
  function despertarLeon(partida, hora) {
    const despiertos = despiertosDe(partida);
    if (hora !== ORDEN_LEONES[despiertos.length]) {
      reiniciar(partida, 7);
      return 'apagados';
    }
    partida.progresoPuzles[7] = { leones: [...despiertos, hora] };
    if (despiertos.length + 1 < ORDEN_LEONES.length) return 'despierto';
    resolver(partida, 7);
    return 'resuelto';
  }

  // La transición de acto sale hasta que se pasa: si se recarga a medias, vuelve a salir.
  const marcaTransicion = partida => `transicion-acto${partida.acto}`;
  const transicionPendiente = partida => partida.acto >= 2 && !partida.conversacionesVistas.includes(marcaTransicion(partida));
  function verTransicion(partida) {
    if (transicionPendiente(partida)) partida.conversacionesVistas.push(marcaTransicion(partida));
  }

  // Puzle 8: cada vuelta sube un nivel (0 baja, 1 correcta, 2 alta) dos manómetros. La placa de la C miente.
  const VALVULAS = { A: [1, 2], B: [2, 3], C: [1, 3], D: [4, 1] };
  const PLACAS = { ...VALVULAS, C: [3, 4] };
  const NIVELES = ['baja', 'correcta', 'alta'];
  const NIVELES_INICIALES = [0, 1, 1, 2];

  // Vueltas de cada válvula: tras tres, todo está como antes. Lo que no cuadre, de un guardado tocado, es 0.
  function vueltasDe(partida) {
    return Object.fromEntries(Object.keys(VALVULAS).map(valvula => {
      const vueltas = partida.progresoPuzles[8]?.vueltas?.[valvula];
      return [valvula, [0, 1, 2].includes(vueltas) ? vueltas : 0];
    }));
  }

  function nivelesDe(partida) {
    const vueltas = Object.entries(vueltasDe(partida));
    return NIVELES_INICIALES.map((inicial, indice) => vueltas.reduce(
      (nivel, [valvula, veces]) => (VALVULAS[valvula].includes(indice + 1) ? nivel + veces : nivel), inicial) % 3);
  }

  // Devuelve 'girada' o 'resuelto' (los cuatro en correcta).
  function girarValvula(partida, valvula) {
    const vueltas = vueltasDe(partida);
    vueltas[valvula] = (vueltas[valvula] + 1) % 3;
    partida.progresoPuzles[8] = { vueltas };
    if (nivelesDe(partida).some(nivel => NIVELES[nivel] !== 'correcta')) return 'girada';
    resolver(partida, 8);
    return 'resuelto';
  }

  // Puzle 9: tres anillos que giran un paso en el sentido del reloj. Se guardan los pasos dados en cada uno.
  const anillosCorazon = () => Juego.datos.puzles[9].anillos;

  // Lo que no cuadre, de un guardado tocado, es 0.
  function pasosDe(partida) {
    const guardados = partida.progresoPuzles[9]?.pasos;
    return anillosCorazon().map((_, anillo) =>
      (Number.isInteger(guardados?.[anillo]) && guardados[anillo] >= 0 ? guardados[anillo] : 0));
  }

  // La pieza que queda arriba, bajo la marca: al girar a la derecha llega la anterior de la lista.
  const piezasArriba = partida => anillosCorazon().map(({ piezas, inicio }, anillo) => {
    const total = piezas.length;
    return piezas[(inicio - pasosDe(partida)[anillo] % total + total) % total].id;
  });

  function girarAnillo(partida, anillo) {
    const pasos = pasosDe(partida);
    pasos[anillo] += 1;
    partida.progresoPuzles[9] = { pasos };
  }

  // Devuelve 'resuelto' o el id del primer anillo mal, de fuera adentro.
  function comprobarCorazon(partida) {
    const arriba = piezasArriba(partida);
    const mal = anillosCorazon().find(({ solucion }, anillo) => arriba[anillo] !== solucion);
    if (mal) return mal.id;
    resolver(partida, 9);
    return 'resuelto';
  }

  Juego.puzles = {
    PISTAS_POR_PUZLE, pistasCompradas, comprarPista, reiniciar, resolver, abrirAlhambra,
    transicionPendiente, verTransicion,
    telescopio: { MANDOS, centroDe, desenfoqueDe, horaDe: horaDeObservacion, mandosDe, mover: moverMando,
      estado: estadoTelescopio, anotarDestellos },
    farola: { PIEZAS, HUECOS, huecosDe, colocar, quitar, giros, comprobar: comprobarFarola },
    mapa: { trazoDe, unir, solucion: solucionMapa, comprobar: comprobarMapa },
    reloj: { horaDe, poner: ponerHora, comprobar: comprobarReloj },
    mosaico: { SITIOS, SUELTAS, HUECOS_LIBRES, FIJAS, colocadasDe, giroDe, girar: girarBaldosa, mover: moverBaldosa,
      malGiradas, comprobar: comprobarMosaico },
    leones: { ORDEN: ORDEN_LEONES, despiertosDe, despertar: despertarLeon },
    valvulas: { VALVULAS, PLACAS, NIVELES, vueltasDe, nivelesDe, girar: girarValvula },
    corazon: { pasosDe, piezasArriba, girar: girarAnillo, comprobar: comprobarCorazon },
  };

  if (typeof module !== 'undefined') module.exports = Juego.puzles;
}
