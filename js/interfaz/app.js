// Interfaz: menú, cambio de pantallas y modales. El estado y el guardado viven en js/logica/.
{
  const { crearPartida, nombreDeActo, resumirPartida } = Juego.estado;
  const { verEscena, viajar, recoger, comentarioDe } = Juego.escena;
  const { crearConversacion, elegirSinRepetir, revelacionPendiente } = Juego.dialogo;
  const porId = id => document.getElementById(id);

  // Solo leer window.localStorage ya puede lanzar error; sin almacén se juega sin guardar.
  let almacenReal = null;
  try {
    almacenReal = window.localStorage;
  } catch {
    almacenReal = null;
  }
  const nombrePrueba = new URLSearchParams(location.search).get('prueba');
  const { guardado, partidaPrueba } = Juego.guardado.prepararSesion(nombrePrueba, Juego.estadosPrueba, almacenReal);

  const pantallas = ['pantallaIntro', 'pantallaMenu', 'pantallaActo', 'pantallaJuego', 'pantallaCreditos', 'pantallaCuaderno', 'pantallaMapa', 'pantallaPuzle',
    'pantallaAcusacion', 'pantallaFinalBueno', 'pantallaFinalMalo'].map(porId);
  const modales = ['modalConfirmar', 'modalPausa', 'modalOpciones', 'modalAviso', 'modalResuelto'].map(porId);
  const formularioOpciones = porId('formularioOpciones');
  const textoPausaNormal = porId('ayudaPausa').textContent;
  let partida = null;
  let origenOpciones = null; // botón que abrió Opciones: "Volver" regresa a él
  let avisoMostrado = false; // el aviso de que no se guarda sale una sola vez por sesión
  let antesDelAviso = null; // modal y foco a los que se vuelve al cerrarlo
  const vecesPulsado = new Map(); // para el segundo texto de una zona; no se guarda
  const ultimasFrases = new Map(); // para no repetir seguidas las frases al azar
  let selectorOrigen = null; // lo que se pulsó para abrir el diálogo: el foco vuelve ahí
  let momentoMusical = null; // lo que se vive sobre la sala y pide pista propia

  // La música sale de lo que se ve: se vuelve a mirar en cada cambio de pantalla, modal o diálogo.
  function actualizarMusica() {
    const pantalla = pantallas.find(cada => !cada.hidden)?.id;
    const modal = modales.find(cada => !cada.hidden)?.id;
    const enPuzle = pantalla === 'pantallaPuzle' || (pantalla === 'pantallaCuaderno' && cuadernoDesdePuzle);
    Juego.sonido.poner(Juego.musica.queSuena({
      pantalla,
      acto: partida?.acto,
      credibilidad: partida?.credibilidad,
      puzle: enPuzle ? puzleAbierto.idPuzle : null,
      momento: momentoMusical,
      dialogo: !porId('veloDialogo').hidden,
      pausa: modal === 'modalPausa' || modal === 'modalAviso' || (modal === 'modalOpciones' && pantalla !== 'pantallaMenu'),
    }), guardado.cargarOpciones());
  }

  // Muestra un modal (o ninguno) y deja inerte lo que queda debajo.
  function mostrarModal(modal) {
    modales.forEach(otro => { otro.hidden = otro !== modal; });
    porId('veloModal').hidden = !modal;
    pantallas.forEach(pantalla => { pantalla.inert = Boolean(modal); });
    // El aviso de lo conseguido espera a que la escena esté a la vista, sin nada delante.
    Juego.avisoLogro.verEscena(!modal && !porId('pantallaJuego').hidden);
    actualizarMusica();
  }

  // Primero la pantalla y luego el modal: así el aviso ve ya cuál queda a la vista.
  function mostrarPantalla(pantallaVisible) {
    pantallas.forEach(pantalla => { pantalla.hidden = pantalla !== pantallaVisible; });
    mostrarModal(null);
  }

  // Tras cada guardado: ajusta el texto de la pausa y, ya dentro de una partida, avisa del fallo.
  // Con ?prueba= se guarda en memoria, que no falla: ni aviso ni cambio.
  function comprobarGuardado() {
    // Todo lo que se consigue se guarda: este es el único sitio donde mirar si hay algo nuevo.
    if (partida) Juego.avisoLogro.anotar(partida);
    const sinGuardar = guardado.sinGuardar();
    porId('ayudaPausa').textContent = sinGuardar ? porId('textoAviso').textContent : textoPausaNormal;
    if (!sinGuardar || avisoMostrado || !partida) return;
    avisoMostrado = true;
    antesDelAviso = { modal: modales.find(modal => !modal.hidden), foco: document.activeElement };
    mostrarModal(porId('modalAviso'));
    porId('botonCerrarAviso').focus();
  }

  function cerrarAviso() {
    mostrarModal(antesDelAviso.modal);
    antesDelAviso.foco.focus();
  }

  // El menú se repinta cada vez, según haya o no una partida que continuar.
  function mostrarMenu() {
    const guardada = guardado.cargarPartida();
    porId('botonContinuar').disabled = !guardada;
    porId('resumenPartida').hidden = !guardada;
    porId('resumenPartida').textContent = guardada ? resumirPartida(guardada) : '';
    mostrarPantalla(porId('pantallaMenu'));
  }

  // Entra en la partida (nueva o continuada) y la guarda sola.
  function entrarEnJuego(partidaElegida) {
    partida = partidaElegida;
    momentoMusical = null;
    Juego.avisoLogro.empezar(partida);
    vecesPulsado.clear();
    ultimasFrases.clear();
    // Una partida anterior que ya estuviera en los túneles entra así en el Acto III.
    viajar(partida, partida.pantalla);
    guardado.guardarPartida(partida);
    cerrarDialogo();
    pintarEscena();
    mostrarPantalla(porId('pantallaJuego'));
    porId('botonPausa').focus();
    // La presentación sin oír va antes de nada; después, la transición de acto que quedara sin ver.
    if (partida.presentacionPendiente) presentarse();
    else if (Juego.puzles.transicionPendiente(partida)) mostrarTransicion();
    else empezarEscenaPendiente();
    comprobarGuardado();
  }

  // Lo primero de una partida nueva: Candela dice a qué sale y señala el cuaderno. Solo se da por oído al terminar,
  // para que recargar a medias no lo pierda.
  function presentarse() {
    const brillar = activo => porId('botonCuaderno').classList.toggle('brilla', activo);
    abrirDialogo('[data-zona]');
    Juego.cajaDialogo.decir(Juego.datos.escenas['plaza-nueva'].trasIntroduccion, {
      alMostrar: linea => brillar(Boolean(linea.brillaCuaderno)),
      alTerminar: () => {
        brillar(false);
        partida.presentacionPendiente = false;
        seguirExplorando();
        guardarSiCambia(true);
      },
      opciones: guardado.cargarOpciones(),
    });
  }

  // Nombre de cada acto que empieza con transición.
  const NOMBRES_TRANSICION = { 2: 'La Alhambra', 3: 'El subsuelo' };

  function mostrarTransicion() {
    porId('pantallaActo').dataset.acto = partida.acto;
    porId('numeroActo').textContent = nombreDeActo(partida);
    porId('nombreTransicion').textContent = NOMBRES_TRANSICION[partida.acto];
    mostrarPantalla(porId('pantallaActo'));
    porId('botonContinuarActo').focus();
  }

  // Lo que sale solo: un final sin cerrar y, en la Sala del Corazón, Aurelio (revelación o vuelta a investigar)
  // y el puzle 9 con la acusación ganada.
  function empezarEscenaPendiente() {
    const final = Juego.acusacion.finalPendiente(partida);
    if (final === 'malo') finalMalo();
    else if (final === 'bueno') finalBueno();
    else if (final === 'visto') mostrarFinalBueno();
    else if (revelacionPendiente(partida) || Juego.acusacion.investigacionPendiente(partida)) hablarCon('aurelio');
    else if (Juego.acusacion.corazonPendiente(partida)) abrirPuzle(9, 'corazon');
  }

  let acusacion = null; // la acusación en marcha; no se guarda el momento

  // Líneas sobre la escena, fuera de una conversación.
  function escenaHablada(lineas, alTerminar) {
    abrirDialogo('[data-figura="aurelio"]');
    Juego.cajaDialogo.decir(lineas, { alTerminar, opciones: guardado.cargarOpciones() });
  }

  function empezarAcusacion() {
    acusacion = Juego.acusacion.crearAcusacion(partida);
    momentoMusical = 'acusacion';
    guardarSiCambia(true);
    escenaHablada(Juego.datos.acusacion.entrada, mostrarAcusacion);
  }

  function mostrarAcusacion() {
    cerrarDialogo();
    mostrarPantalla(porId('pantallaAcusacion'));
    Juego.pantallaAcusacion.pintar(acusacion, partida.credibilidad);
  }

  // Las réplicas se dicen sobre la sala y después se vuelve a la lista de pruebas (o se acaba).
  function presentarPrueba(idPrueba) {
    const { resultado, lineas } = acusacion.presentar(idPrueba);
    // La victoria se guarda ya, antes de oír el resto.
    guardado.guardarPartida(partida);
    pintarEscena();
    mostrarPantalla(porId('pantallaJuego'));
    const despues = {
      perdida: () => escenaHablada(Juego.datos.acusacion.consuelo, finalMalo),
      ganada: () => {
        momentoMusical = null;
        seguirExplorando();
        empezarEscenaPendiente();
      },
    };
    escenaHablada(lineas, despues[resultado] ?? mostrarAcusacion);
    Juego.sonido.sintonia(resultado === 'acierto' || resultado === 'ganada' ? 's04' : 's05');
    comprobarGuardado();
  }

  // Cada final: narración (se puede saltar) y después su pantalla.
  function finalMalo() {
    momentoMusical = null;
    cerrarDialogo();
    verEscenaNarrada(Juego.datos.finalMalo, () => {
      mostrarPantalla(porId('pantallaFinalMalo'));
      porId('botonIntentar').focus();
    });
  }

  function finalBueno() {
    cerrarDialogo();
    verEscenaNarrada(Juego.datos.finalBueno, () => {
      Juego.acusacion.verFinalBueno(partida);
      guardado.guardarPartida(partida);
      mostrarFinalBueno();
      comprobarGuardado();
    });
  }

  function mostrarFinalBueno() {
    mostrarPantalla(porId('pantallaFinalBueno'));
    porId('botonVerCreditos').focus();
  }

  function reintentarAcusacion() {
    Juego.acusacion.reintentar(partida);
    mostrarPantalla(porId('pantallaJuego'));
    empezarAcusacion(); // guarda y deja la credibilidad entera
  }

  function volverAInvestigar() {
    Juego.acusacion.volverAInvestigar(partida);
    guardado.guardarPartida(partida);
    mostrarPantalla(porId('pantallaJuego'));
    porId('botonPausa').focus();
    empezarEscenaPendiente();
    comprobarGuardado();
  }

  function mostrarCreditos() {
    mostrarPantalla(porId('pantallaCreditos'));
    porId('botonVolverMenu').focus();
  }

  function pasarTransicion() {
    Juego.puzles.verTransicion(partida);
    guardado.guardarPartida(partida);
    mostrarPantalla(porId('pantallaJuego'));
    porId('botonPausa').focus();
    empezarEscenaPendiente();
    comprobarGuardado();
  }

  function crearElemento(etiqueta, propiedades = {}, medidas = {}) {
    const elemento = Object.assign(document.createElement(etiqueta), propiedades);
    for (const [propiedad, pixeles] of Object.entries(medidas)) elemento.style[propiedad] = `${pixeles}px`;
    return elemento;
  }

  // Figura o gentío: el botón mide lo que se pulsa y la imagen, centrada, sobresale sin robar clics.
  function crearFigura({ id, nombre, imagen, x, pies, alto, ancho }, clase) {
    const boton = crearElemento('button', { type: 'button', className: clase },
      { left: x - ancho / 2, top: pies - alto, width: ancho, height: alto });
    boton.dataset.figura = id;
    boton.setAttribute('aria-label', nombre);
    boton.append(crearElemento('img', { src: imagen, alt: '' }));
    return boton;
  }

  function crearZona(zonaEscena) {
    const { id, nombre, x, y, ancho, alto, imagen, anchoImagen, recoge } = zonaEscena;
    // Los objetos destellan para que se vean; los engranajes no, que están escondidos a propósito.
    const boton = crearElemento('button', { type: 'button', className: recoge?.objeto ? 'zona por-recoger' : 'zona' },
      { left: x, top: y, width: ancho, height: alto });
    boton.dataset.zona = id;
    boton.setAttribute('aria-label', nombre);
    if (imagen) boton.append(crearElemento('img', { src: imagen, alt: '' }, { width: anchoImagen }));
    // Se mira al pulsar qué hace la zona ahora: una conversación puede haberlo cambiado sin repintar la escena.
    boton.addEventListener('click', () => pulsarZona(verEscena(partida).zonas.find(actual => actual.id === id)));
    return boton;
  }

  function crearSalida({ lado, destino }) {
    const { nombre } = Juego.datos.lugares[destino];
    const texto = { izquierda: `‹ ${nombre}`, derecha: `${nombre} ›`, centro: nombre }[lado];
    const boton = crearElemento('button', { type: 'button', className: `placa salida ${lado}`, textContent: texto });
    boton.dataset.destino = destino;
    boton.addEventListener('click', () => irA(destino));
    return boton;
  }

  // Cambia de lugar, por una salida o desde el mapa.
  function irA(destino) {
    const primeraVez = !partida.lugaresVisitados.includes(destino);
    viajar(partida, destino);
    guardado.guardarPartida(partida);
    pintarEscena();
    // El botón pulsado ya no se ve: el foco pasa a la primera salida del sitio nuevo.
    porId('salidas').querySelector('button')?.focus();
    if (Juego.puzles.transicionPendiente(partida)) mostrarTransicion();
    else {
      comentarLlegada(destino, primeraVez);
      empezarEscenaPendiente();
    }
    comprobarGuardado();
  }

  // Donde no hay nadie (Torre de la Vela), Candela piensa en voz alta al llegar.
  function comentarLlegada(destino, primeraVez) {
    const { alLlegar, alVolver } = Juego.datos.escenas[destino];
    if (!alLlegar) return;
    const pensamiento = primeraVez ? comentarioDe(alLlegar, 0) : elegirSinRepetir(alVolver, destino, ultimasFrases);
    comentar(pensamiento, '[data-zona]');
  }

  let cuadernoDesdePuzle = false; // abierto con "Ver el dibujo": al cerrar se vuelve al puzle

  // `idPista` abre el cuaderno por esa pista, desde el puzle y sin el mapa (que sacaría de él).
  function abrirCuaderno(idPista) {
    cuadernoDesdePuzle = Boolean(idPista);
    porId('pestana-mapa').hidden = cuadernoDesdePuzle;
    Juego.libroMapa.abrirCuaderno(partida, idPista);
    mostrarPantalla(porId('pantallaCuaderno'));
    porId('pestana-pistas').focus();
  }

  // El puzle se quedó como estaba debajo: basta con volver a enseñarlo, sin abrirlo de nuevo.
  function cerrarCuaderno() {
    if (!cuadernoDesdePuzle) {
      cerrarLibro('botonCuaderno');
      return;
    }
    cuadernoDesdePuzle = false;
    mostrarPantalla(porId('pantallaPuzle'));
    porId('botonDibujo').focus();
  }

  function abrirMapa() {
    Juego.libroMapa.abrirMapa(partida, guardado.cargarOpciones().marcasNuevas);
    mostrarPantalla(porId('pantallaMapa'));
    porId('botonCerrarMapa').focus();
  }

  // Cierra el cuaderno o el mapa: se vuelve a la escena y al botón que lo abrió.
  function cerrarLibro(idBoton) {
    mostrarPantalla(porId('pantallaJuego'));
    porId(idBoton).focus();
  }

  // Repinta la pantalla actual entera: es barato y así nunca queda nada de antes.
  function pintarEscena() {
    const { fondo, salidas, figuras, gentio, zonas } = verEscena(partida);
    porId('pantallaJuego').style.backgroundImage = `url("${fondo}")`;
    porId('nombreLugar').textContent = Juego.datos.lugares[partida.pantalla].nombre;
    porId('nombreActo').textContent = nombreDeActo(partida);
    porId('contadorEngranajes').textContent = partida.engranajes;
    // El orden manda: zonas debajo, después las figuras y el gentío por delante de la tarima.
    porId('escena').replaceChildren(
      ...zonas.map(crearZona),
      ...figuras.map(datosFigura => {
        const boton = crearFigura(datosFigura, 'figura');
        if (Juego.datos.personajes[datosFigura.id]) boton.addEventListener('click', () => hablarCon(datosFigura.id));
        return boton;
      }),
      ...(gentio ? [crearGentio(gentio)] : []),
    );
    porId('salidas').replaceChildren(...salidas.map(crearSalida));
  }

  let puzleAbierto = null; // qué puzle y desde qué zona: para volver a ella

  function abrirPuzle(idPuzle, idZona) {
    puzleAbierto = { idPuzle, idZona };
    mostrarPantalla(porId('pantallaPuzle'));
    Juego.puzle.abrir(partida, idPuzle);
    porId('botonSalirPuzle').focus();
  }

  // Vuelve del puzle a la escena, ya con los cambios que haya dejado.
  function salirDePuzle() {
    pintarEscena();
    mostrarPantalla(porId('pantallaJuego'));
    (porId('escena').querySelector(`[data-zona="${puzleAbierto.idZona}"]`) ?? porId('botonPausa')).focus();
  }

  // Introducción o escena final, con las opciones de sonido y subtítulos.
  function verEscenaNarrada(datos, terminado) {
    mostrarPantalla(porId('pantallaIntro'));
    const { subtitulos, volumenMusica } = guardado.cargarOpciones();
    Juego.intro.empezar({ datos, subtitulos, volumen: volumenMusica, terminado });
    porId('botonAvanzarIntro').focus();
  }

  // Tras el aviso de resuelto, Candela comenta lo que ha descubierto (si el puzle lo tiene) o se ve su escena.
  function seguirTrasResolver() {
    const { alResolver, escenaFinal } = Juego.datos.puzles[puzleAbierto.idPuzle];
    if (escenaFinal) {
      // Al acabar la escena se ve la escalera abierta: suena entonces su sintonía.
      verEscenaNarrada(Juego.datos[escenaFinal], () => {
        salirDePuzle();
        Juego.sonido.sintonia('s06');
      });
      return;
    }
    salirDePuzle();
    if (!alResolver) return;
    // El texto va en el puzle o es un comentario de la escena.
    comentar(typeof alResolver === 'string' ? comentarioDe(alResolver, 0) : alResolver,
      `[data-zona="${puzleAbierto.idZona}"]`, puzleAbierto.idPuzle === 9 ? finalBueno : undefined);
  }

  function pulsarZona(zonaEscena) {
    const { id, comentario, puzle } = zonaEscena;
    if (puzle) {
      // Algunos, al abrirlos, apuntan además que se han mirado.
      guardarSiCambia(recoger(partida, zonaEscena));
      abrirPuzle(puzle, id);
      return;
    }
    const cambiado = recoger(partida, zonaEscena);
    if (cambiado) {
      guardado.guardarPartida(partida);
      pintarEscena();
    }
    if (comentario) {
      const veces = vecesPulsado.get(comentario) ?? 0;
      vecesPulsado.set(comentario, veces + 1);
      // El cartel desaparece al recogerlo: el foco volverá al tablón que deja vacío.
      comentar(comentarioDe(comentario, veces), `[data-zona="${id === 'cartel' ? 'tablon' : id}"]`);
    }
    if (cambiado) comprobarGuardado();
  }

  // Mientras hay diálogo, la escena queda debajo, sin poder pulsarse y sin salidas.
  function abrirDialogo(selector) {
    selectorOrigen = selector;
    porId('exploracion').inert = true;
    porId('salidas').hidden = true;
    porId('veloDialogo').hidden = false;
    actualizarMusica();
  }

  function cerrarDialogo() {
    Juego.cajaDialogo.cerrar();
    porId('exploracion').inert = false;
    porId('salidas').hidden = false;
    porId('veloDialogo').hidden = true;
    porId('escena').querySelector('.hablando')?.classList.remove('hablando');
    actualizarMusica();
  }

  // Al cerrar, el foco vuelve a lo que se pulsó (o a la pausa si ya no está).
  function seguirExplorando() {
    cerrarDialogo();
    (porId('escena').querySelector(selectorOrigen) ?? porId('botonPausa')).focus();
  }

  // Una línea suelta (casi siempre un pensamiento de Candela) y se vuelve a explorar.
  function comentar({ quien = 'candela', expresion, texto }, selector, alTerminar = seguirExplorando) {
    abrirDialogo(selector);
    Juego.cajaDialogo.decir([{ quien, expresion, texto }], { alTerminar, opciones: guardado.cargarOpciones() });
  }

  function crearGentio(datosGentio) {
    const boton = crearFigura(datosGentio, 'gentio');
    boton.addEventListener('click', () => {
      const pensamiento = elegirSinRepetir(Juego.datos.gentio, 'gentio', ultimasFrases);
      comentar(pensamiento, '[data-figura="gentio"]');
    });
    return boton;
  }

  function guardarSiCambia(cambiado) {
    if (!cambiado) return;
    guardado.guardarPartida(partida);
    comprobarGuardado();
  }

  // Conversación completa: líneas, turno de Candela y vuelta a empezar hasta que se despide.
  function hablarCon(idPersonaje) {
    const conversacion = crearConversacion(partida, idPersonaje, ultimasFrases);
    const opcionesJuego = guardado.cargarOpciones();
    // Leandro y la revelación tienen pista propia; el puzle 5 es un puzle aunque se hable.
    const { obligatoria } = Juego.datos.personajes[idPersonaje];
    if (conversacion.puerta) momentoMusical = 'objeciones';
    else if (idPersonaje === 'leandro') momentoMusical = 'leandro';
    else if (obligatoria && !partida.conversacionesVistas.includes(obligatoria)) momentoMusical = 'revelacion';
    else momentoMusical = null;
    abrirDialogo(`[data-figura="${idPersonaje}"]`);
    porId('escena').querySelector(selectorOrigen).classList.add('hablando');

    const decir = (lineas, alTerminar = turnoDeCandela) => Juego.cajaDialogo.decir(lineas, {
      alTerminar,
      alMostrar: linea => guardarSiCambia(conversacion.anotar(linea)),
      opciones: opcionesJuego,
    });

    function turnoDeCandela() {
      Juego.cajaDialogo.elegir(conversacion.opciones(), ({ tipo, id }) => {
        // El último tema de una escena obligatoria la cierra sola.
        if (tipo === 'tema') decir(conversacion.elegirTema(id), conversacion.completar() ? irALaAcusacion : turnoDeCandela);
        else if (tipo === 'acusar') decir(conversacion.aceptarAcusacion(), irALaAcusacion);
        else if (tipo === 'adios') decir(conversacion.despedida(), despedirse);
        else if (tipo === 'repites') decir(conversacion.repetir());
        else if (tipo === 'ensenar') elegirQueEnsenar(clave => decir(conversacion.ensenar(clave)), turnoDeCandela);
      });
    }

    function irALaAcusacion() {
      despedirse();
      empezarAcusacion();
    }

    // Solo al despedirse queda apuntado lo oído.
    function despedirse() {
      conversacion.terminar();
      guardado.guardarPartida(partida);
      momentoMusical = null;
      seguirExplorando();
      comprobarGuardado();
    }

    function elegirQueEnsenar(alElegir, alVolver) {
      const cosas = [...conversacion.ensenables(), { tipo: 'volver', texto: 'Volver' }];
      Juego.cajaDialogo.elegir(cosas, ({ tipo, id }) => {
        if (tipo === 'volver') alVolver();
        else alElegir(id);
      });
    }

    // Puzle 5: cada objeción se contesta con una frase o enseñando algo.
    function objetar(indice) {
      Juego.cajaDialogo.elegir(conversacion.respuestas(indice), ({ tipo }) => {
        if (tipo === 'ensenar') elegirQueEnsenar(clave => contestar(indice, clave), () => objetar(indice));
        else contestar(indice);
      });
    }

    // Un fallo termina la charla; se guarda ya (igual que la última acertada), antes de oír el resto.
    function contestar(indice, ensenado) {
      const { acierto, abierta, despide, lineas } = conversacion.responder(indice, ensenado);
      if (despide) {
        guardarSiCambia(true);
        decir(lineas, despedirse);
      }
      else if (!abierta) decir(lineas, () => objetar(indice + 1));
      else {
        guardado.guardarPartida(partida);
        comprobarGuardado();
        // Al acabar, la escena ya es la del Acto II (puerta abierta y salidas a la Alhambra), tras la transición.
        decir(lineas, () => {
          pintarEscena();
          despedirse();
          mostrarTransicion();
          Juego.sonido.sintonia('s06');
        });
        Juego.sonido.sintonia('s03');
      }
    }

    const trasEntrada = conversacion.puerta ? () => objetar(conversacion.objecionInicial) :conversacion.sinTurno ? despedirse : turnoDeCandela;
    decir(conversacion.empezar(), trasEntrada);
    guardarSiCambia(conversacion.conocer());
  }

  // Los controles reflejan lo guardado cada vez que se abren las opciones.
  function abrirOpciones(botonOrigen) {
    origenOpciones = botonOrigen;
    for (const [nombre, valor] of Object.entries(guardado.cargarOpciones())) {
      const control = formularioOpciones.elements[nombre];
      if (typeof valor === 'boolean') control.checked = valor;
      else control.value = valor;
    }
    mostrarModal(porId('modalOpciones'));
    porId('volumenMusica').focus();
  }

  function cerrarOpciones() {
    mostrarModal(origenOpciones.closest('.modal'));
    origenOpciones.focus();
  }

  function abrirPausa() {
    guardado.guardarPartida(partida);
    mostrarModal(porId('modalPausa'));
    porId('botonSeguir').focus();
    comprobarGuardado();
  }

  function seguirJugando() {
    mostrarModal(null);
    porId(porId('pantallaAcusacion').hidden ? 'botonPausa' : 'botonPausaAcusacion').focus();
  }

  function cerrarConfirmacion() {
    mostrarModal(null);
    porId('botonNueva').focus();
  }

  // Partida nueva: se guarda ya (recargar a medias deja Continuar) y se entra al acabar la introducción.
  function empezarNueva() {
    const nueva = crearPartida({ presentacionPendiente: true });
    guardado.guardarPartida(nueva);
    verEscenaNarrada(Juego.datos.intro, () => entrarEnJuego(nueva));
  }

  // Con una partida guardada, empezar otra pide confirmación antes de borrarla.
  function pedirNuevaPartida() {
    const guardada = guardado.cargarPartida();
    if (!guardada) {
      empezarNueva();
      return;
    }
    porId('textoConfirmar').textContent =
      `Se borrará la partida guardada (${resumirPartida(guardada)}). No se puede deshacer.`;
    mostrarModal(porId('modalConfirmar'));
    porId('botonCancelar').focus();
  }

  porId('botonContinuarActo').addEventListener('click', pasarTransicion);
  porId('botonContinuar').addEventListener('click', () => {
    const guardada = guardado.cargarPartida();
    if (guardada) entrarEnJuego(guardada);
    else mostrarMenu();
  });
  porId('botonNueva').addEventListener('click', pedirNuevaPartida);
  porId('botonCancelar').addEventListener('click', cerrarConfirmacion);
  porId('botonBorrar').addEventListener('click', empezarNueva);
  porId('botonOpcionesMenu').addEventListener('click', evento => abrirOpciones(evento.currentTarget));
  porId('botonOpcionesPausa').addEventListener('click', evento => abrirOpciones(evento.currentTarget));
  porId('botonVolverOpciones').addEventListener('click', cerrarOpciones);
  porId('botonPausa').addEventListener('click', abrirPausa);
  porId('botonPausaAcusacion').addEventListener('click', abrirPausa);
  porId('botonSeguir').addEventListener('click', seguirJugando);
  porId('botonSalir').addEventListener('click', () => {
    guardado.guardarPartida(partida);
    mostrarMenu();
    porId('botonContinuar').focus();
    comprobarGuardado();
  });
  porId('botonCerrarAviso').addEventListener('click', cerrarAviso);
  porId('botonCreditos').addEventListener('click', mostrarCreditos);
  porId('botonVerCreditos').addEventListener('click', mostrarCreditos);
  porId('botonFinMenu').addEventListener('click', () => {
    mostrarMenu();
    porId('botonContinuar').focus();
  });
  porId('botonIntentar').addEventListener('click', reintentarAcusacion);
  porId('botonInvestigar').addEventListener('click', volverAInvestigar);
  porId('botonVolverMenu').addEventListener('click', () => {
    mostrarMenu();
    porId('botonCreditos').focus();
  });

  // Cada cambio en las opciones se guarda al momento, aparte de la partida.
  formularioOpciones.addEventListener('input', () => {
    const controles = formularioOpciones.elements;
    guardado.guardarOpciones({
      volumenMusica: Number(controles.volumenMusica.value),
      volumenEfectos: Number(controles.volumenEfectos.value),
      velocidadTexto: controles.velocidadTexto.value,
      marcasNuevas: controles.marcasNuevas.checked,
      subtitulos: controles.subtitulos.checked,
    });
    actualizarMusica();
    comprobarGuardado();
  });

  Juego.libroMapa.preparar({
    guardar: () => {
      guardado.guardarPartida(partida);
      comprobarGuardado();
    },
    viajar: destino => {
      mostrarPantalla(porId('pantallaJuego'));
      irA(destino);
    },
  });
  Juego.puzle.preparar({
    guardar: () => {
      guardado.guardarPartida(partida);
      comprobarGuardado();
    },
    salir: salirDePuzle,
    verDibujo: abrirCuaderno,
    resuelto: (idPuzle, titulo) => {
      porId('nombreResuelto').textContent = `Puzle ${idPuzle}: ${titulo}`;
      mostrarModal(porId('modalResuelto'));
      Juego.sonido.sintonia('s03');
      porId('botonSeguirResuelto').focus();
    },
  });
  Juego.pantallaAcusacion.preparar({ presentar: presentarPrueba });
  porId('botonSeguirResuelto').addEventListener('click', seguirTrasResolver);
  porId('botonCuaderno').addEventListener('click', () => abrirCuaderno());
  porId('botonMapa').addEventListener('click', abrirMapa);
  porId('pestana-mapa').addEventListener('click', abrirMapa);
  porId('botonCerrarCuaderno').addEventListener('click', cerrarCuaderno);
  porId('botonCerrarMapa').addEventListener('click', () => cerrarLibro('botonMapa'));

  // Escape cierra el modal abierto, como se espera de un diálogo.
  document.addEventListener('keydown', evento => {
    if (evento.key !== 'Escape') return;
    if (!porId('modalAviso').hidden) cerrarAviso();
    else if (!porId('modalOpciones').hidden) cerrarOpciones();
    else if (!porId('modalPausa').hidden) seguirJugando();
    else if (!porId('modalConfirmar').hidden) cerrarConfirmacion();
    else if (!porId('pantallaCuaderno').hidden) cerrarCuaderno();
    else if (!porId('pantallaMapa').hidden) cerrarLibro('botonMapa');
    // En la acusación no hay diálogo que pasar: Escape pausa.
    else if (!porId('pantallaAcusacion').hidden) abrirPausa();
    else Juego.cajaDialogo.escapar();
  });

  // La lista de sonidos de los créditos sale de los datos.
  porId('listaSonidos').append(...Juego.datos.sonidos.map(({ nombre, autor, licencia }) => {
    const fila = document.createElement('li');
    fila.textContent = `${nombre}, ${autor} (${licencia})`;
    return fila;
  }));

  // Con ?prueba= se entra directo en el estado pedido; si no, al menú.
  if (partidaPrueba) entrarEnJuego(partidaPrueba);
  else mostrarMenu();
}
