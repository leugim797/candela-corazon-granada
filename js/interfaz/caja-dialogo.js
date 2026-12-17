// Caja de diálogo: retrato, nombre, texto letra a letra y turno de Candela. No sabe de conversaciones.
{
  const porId = id => document.getElementById(id);
  const MILISEGUNDOS_POR_LETRA = { lenta: 55, normal: 30, rapida: 15 };

  let temporizador = null;
  let textoCompleto = '';
  let lineasPendientes = [];
  let alAcabar = null;
  let alDecir = null;
  let ajustes = { velocidadTexto: 'normal', volumenEfectos: 0 };

  // Pinta lo escrito; el resto va invisible para que las palabras no salten de renglón.
  function pintarTexto(letras) {
    porId('textoDialogo').textContent = textoCompleto.slice(0, letras);
    porId('restoDialogo').textContent = textoCompleto.slice(letras);
  }

  function parar() {
    clearTimeout(temporizador);
    temporizador = null;
  }

  function escribir(quien) {
    const { tono, ritmo } = Juego.datos.tecleos[quien];
    let letras = 0;
    const siguiente = () => {
      letras += 1;
      pintarTexto(letras);
      if (textoCompleto[letras - 1] !== ' ') Juego.tecleo.sonar(tono, ajustes.volumenEfectos);
      temporizador = letras < textoCompleto.length
        ? setTimeout(siguiente, MILISEGUNDOS_POR_LETRA[ajustes.velocidadTexto] * ritmo)
        : null;
    };
    pintarTexto(0);
    siguiente();
  }

  const nombreDe = quien => (quien === 'candela' ? 'Candela' : Juego.datos.personajes[quien].nombre);

  // Solo se ve el retrato del que habla: Candela a la izquierda, el otro a la derecha. El que sale
  // conserva su imagen mientras se desliza.
  function ponerHablante(quien, expresion) {
    const esCandela = quien === 'candela';
    const retrato = porId(esCandela ? 'retratoCandela' : 'retratoOtro');
    retrato.src = Juego.dialogo.rutaRetrato(quien, expresion);
    retrato.alt = `${nombreDe(quien)}, ${expresion.toLowerCase()}`;
    retrato.classList.remove('fuera');
    retrato.hidden = false;
    porId(esCandela ? 'retratoOtro' : 'retratoCandela').classList.add('fuera');
    porId('nombreHablante').textContent = nombreDe(quien);
    porId('nombreHablante').className = `placa nombre ${esCandela ? 'izquierda' : 'derecha'}`;
    porId('nombreHablante').hidden = false;
  }

  function mostrarLinea(linea) {
    const { quien, expresion, texto } = linea;
    const pensamiento = texto.startsWith('(');
    textoCompleto = pensamiento ? texto : `«${texto}»`;
    ponerHablante(quien, expresion);
    porId('cajaDialogo').classList.toggle('habla-candela', quien === 'candela');
    porId('cajaOpciones').hidden = true;
    porId('botonMasOpciones').hidden = true;
    porId('cajaDialogo').hidden = false;
    porId('cajaDialogo').classList.toggle('pensamiento', pensamiento);
    porId('lecturaDialogo').textContent = `${porId('nombreHablante').textContent}: ${textoCompleto}`;
    porId('cajaDialogo').focus();
    escribir(quien);
    alDecir?.(linea);
  }

  // Primer clic: completa la línea. El siguiente: pasa a la otra o termina.
  function avanzar() {
    if (temporizador !== null) {
      parar();
      pintarTexto(textoCompleto.length);
    } else if (lineasPendientes.length) {
      mostrarLinea(lineasPendientes.shift());
    } else {
      alAcabar();
    }
  }

  function decir(lineas, { alTerminar, alMostrar, opciones }) {
    parar();
    ajustes = opciones;
    alAcabar = alTerminar;
    alDecir = alMostrar;
    lineasPendientes = [...lineas];
    if (lineasPendientes.length) mostrarLinea(lineasPendientes.shift());
    else alTerminar();
  }

  function crearOpcion(opcion, alElegir) {
    const boton = Object.assign(document.createElement('button'), { type: 'button', className: 'respuesta' });
    boton.dataset.opcion = opcion.id ?? opcion.tipo;
    const icono = Object.assign(document.createElement('img'), opcion.lupa
      ? { src: 'assets/interfaz/icono-lupa.webp', alt: 'Por una pista:', className: 'lupa' }
      : { src: 'assets/objetos/engranaje.webp', alt: '' });
    boton.append(icono, opcion.texto);
    boton.addEventListener('click', () => alElegir(opcion));
    return boton;
  }

  // Turno de Candela. La última opción está en todas las páginas y, si es despedida o "Volver", es la salida.
  function elegir(opciones, alElegir, pagina = 0) {
    parar();
    ponerHablante('candela', 'Neutral');
    porId('cajaDialogo').hidden = true;
    const paginas = Juego.dialogo.paginar(opciones);
    const botones = paginas[pagina].map(opcion => crearOpcion(opcion, alElegir));
    // Sin ellas (escena obligatoria), Escape no debe elegir nada.
    if (['adios', 'volver'].includes(paginas[pagina].at(-1).tipo)) botones.at(-1).classList.add('salida-turno');
    porId('listaOpciones').replaceChildren(...botones);
    porId('listaOpciones').classList.toggle('paginada', paginas.length > 1);
    porId('botonMasOpciones').hidden = paginas.length < 2;
    porId('botonMasOpciones').onclick = () => elegir(opciones, alElegir, (pagina + 1) % paginas.length);
    porId('cajaOpciones').hidden = false;
    botones[0].focus();
  }

  // Escape: pasa de línea o, en el turno de Candela, elige la salida.
  function escapar() {
    if (!porId('cajaDialogo').hidden) avanzar();
    else if (!porId('cajaOpciones').hidden) porId('listaOpciones').querySelector('.salida-turno')?.click();
  }

  function cerrar() {
    parar();
    const piezas = ['retratoCandela', 'retratoOtro', 'nombreHablante', 'botonMasOpciones', 'cajaDialogo', 'cajaOpciones'];
    for (const id of piezas) porId(id).hidden = true;
    porId('lecturaDialogo').textContent = '';
  }

  porId('cajaDialogo').addEventListener('click', avanzar);
  porId('veloDialogo').addEventListener('click', () => {
    if (!porId('cajaDialogo').hidden) avanzar();
  });

  Juego.cajaDialogo = { decir, elegir, escapar, cerrar };
}
