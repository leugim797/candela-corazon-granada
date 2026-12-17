// Plantilla común de los puzles: enunciado, pistas, área de juego, Salir, Reiniciar, Comprobar y bloc de notas.
// Cada puzle registra su área en Juego.areasPuzle[id] = contexto => ({ pintar, comprobar }).
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};
  const porId = id => document.getElementById(id);

  let avisos = null; // funciones de app.js: guardar, salir y resuelto
  let partida = null;
  let idPuzle = null;
  let area = null;
  let dibujando = false;

  // Comentario con retrato. El puzle 9 son frases de Aurelio; en los demás, la cara de Candela sale del texto.
  // Entre paréntesis es un pensamiento (cursiva).
  function decir(texto = '') {
    const parrafo = porId('textoComentario');
    parrafo.textContent = texto;
    parrafo.hidden = porId('marcoComentario').hidden = !texto;
    if (!texto) return;
    parrafo.classList.toggle('pensamiento', texto.startsWith('('));
    const quien = idPuzle === 9 ? 'aurelio' : 'candela';
    let expresion = texto.startsWith('(¡') ? 'sorprendida' : 'pensativa';
    if (quien === 'aurelio') expresion = 'neutral';
    const retrato = porId('retratoComentario');
    retrato.src = Juego.dialogo.rutaRetrato(quien, expresion);
    retrato.alt = quien === 'candela' ? 'Candela' : Juego.datos.personajes.aurelio.nombre;
  }

  function crear(etiqueta, propiedades) {
    return Object.assign(document.createElement(etiqueta), propiedades);
  }

  // Cada pista está leída, a la venta (la siguiente) o esperando a la anterior.
  function pintarPistas() {
    const textos = Juego.datos.puzles[idPuzle].pistas;
    const compradas = Juego.puzles.pistasCompradas(partida, idPuzle);
    const sinEngranajes = partida.engranajes < 1;
    porId('contadorPuzle').textContent = partida.engranajes;
    porId('listaPistasPuzle').replaceChildren(...textos.map((texto, indice) => {
      const fila = crear('li', {});
      const numero = indice + 1;
      if (indice < compradas) {
        fila.className = 'leida';
        fila.append(crear('b', { textContent: `Pista ${numero}` }), crear('span', { textContent: texto }));
      } else if (indice === compradas) {
        const boton = crear('button', { type: 'button', className: 'comprar-pista', disabled: sinEngranajes });
        const precio = crear('span', { className: 'precio' });
        precio.append(crear('img', { src: 'assets/objetos/engranaje.webp', alt: '' }), '1 engranaje');
        boton.append(crear('span', { textContent: `Pista ${numero}` }), precio);
        boton.addEventListener('click', comprar);
        fila.append(boton);
      } else {
        fila.className = 'falta';
        fila.append(crear('span', { textContent: `Pista ${numero}` }), crear('span', { textContent: 'Antes, la anterior' }));
      }
      return fila;
    }));
    porId('avisoPistas').hidden = !sinEngranajes || compradas >= textos.length;
  }

  function comprar() {
    if (!Juego.puzles.comprarPista(partida, idPuzle)) return;
    avisos.guardar();
    pintarPistas();
    // Alguna pista se ve también en el área de juego.
    area.alComprarPista?.();
    (porId('listaPistasPuzle').querySelector('button:enabled') ?? porId('botonBloc')).focus();
  }

  // Bloc de notas: capa transparente para rayar. No se guarda.
  const lienzoBloc = () => porId('lienzoBloc');

  function abrirBloc(abierto) {
    porId('bloc').hidden = !abierto;
    porId('botonBloc').setAttribute('aria-expanded', abierto);
    elegirLapiz(abierto);
    dibujando = false;
  }

  // Con el lápiz soltado, los clics pasan a las piezas y lo rayado sigue a la vista.
  function elegirLapiz(cogido) {
    porId('botonLapiz').setAttribute('aria-pressed', cogido);
    lienzoBloc().classList.toggle('soltado', !cogido);
  }

  function borrarBloc() {
    lienzoBloc().getContext('2d').clearRect(0, 0, lienzoBloc().width, lienzoBloc().height);
  }

  // Del puntero (pantalla escalada) a las coordenadas del dibujo.
  function puntoBloc({ clientX, clientY }) {
    const caja = lienzoBloc().getBoundingClientRect();
    return [(clientX - caja.left) * lienzoBloc().width / caja.width, (clientY - caja.top) * lienzoBloc().height / caja.height];
  }

  function trazar(evento) {
    if (!dibujando) return;
    const pincel = lienzoBloc().getContext('2d');
    pincel.lineTo(...puntoBloc(evento));
    pincel.stroke();
  }

  function empezarTrazo(evento) {
    if (evento.button !== 0) return;
    dibujando = true;
    lienzoBloc().setPointerCapture(evento.pointerId);
    const pincel = lienzoBloc().getContext('2d');
    pincel.lineWidth = 3;
    pincel.lineCap = pincel.lineJoin = 'round';
    pincel.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--grafito');
    const punto = puntoBloc(evento);
    // El lienzo no pinta un trazo de longitud cero: el punto de un clic se rellena aparte.
    pincel.fillStyle = pincel.strokeStyle;
    pincel.beginPath();
    pincel.arc(...punto, pincel.lineWidth / 2, 0, 2 * Math.PI);
    pincel.fill();
    pincel.beginPath();
    pincel.moveTo(...punto);
  }

  function abrir(partidaActual, id) {
    partida = partidaActual;
    idPuzle = id;
    const datos = Juego.datos.puzles[id];
    porId('numeroPuzle').textContent = `Puzle ${id}`;
    porId('tituloPuzle').textContent = datos.titulo;
    porId('enunciadoPuzle').textContent = datos.enunciado;
    // Hay puzles que empiezan con un pensamiento de Candela sobre lo que tiene delante.
    decir(datos.alAbrir ? Juego.escena.comentarioDe(datos.alAbrir, 0).texto : '');
    porId('botonDibujo').hidden = !partida.pistas.includes(datos.dibujo);
    borrarBloc();
    abrirBloc(false);
    pintarPistas();
    area = Juego.areasPuzle[id]({
      contenedor: porId('areaPuzle'),
      partida,
      guardar: avisos.guardar,
      comentar: clave => decir(clave ? datos.comentarios[clave] : ''),
      resuelto: () => avisos.resuelto(id, datos.titulo),
    });
    // Los puzles que se resuelven solos no tienen botón de comprobar.
    porId('botonComprobar').hidden = !area.comprobar;
    area.pintar();
  }

  function preparar(funciones) {
    avisos = funciones;
    porId('botonSalirPuzle').addEventListener('click', () => {
      if (area.ocupado?.()) return;
      area.cerrar?.();
      avisos.salir();
    });
    porId('botonReiniciar').addEventListener('click', () => {
      if (area.ocupado?.()) return;
      area.cerrar?.();
      Juego.puzles.reiniciar(partida, idPuzle);
      avisos.guardar();
      decir('');
      area.pintar();
    });
    porId('botonComprobar').addEventListener('click', () => area.comprobar());
    porId('botonDibujo').addEventListener('click', () => {
      if (area.ocupado?.()) return;
      avisos.verDibujo(Juego.datos.puzles[idPuzle].dibujo);
    });
    porId('botonBloc').addEventListener('click', () => abrirBloc(porId('bloc').hidden));
    porId('botonCerrarBloc').addEventListener('click', () => {
      abrirBloc(false);
      porId('botonBloc').focus();
    });
    porId('botonLapiz').addEventListener('click', () => {
      elegirLapiz(porId('botonLapiz').getAttribute('aria-pressed') !== 'true');
    });
    porId('botonBorrarBloc').addEventListener('click', borrarBloc);
    lienzoBloc().addEventListener('pointerdown', empezarTrazo);
    lienzoBloc().addEventListener('pointermove', trazar);
    lienzoBloc().addEventListener('pointerup', () => { dibujando = false; });
    lienzoBloc().addEventListener('pointercancel', () => { dibujando = false; });
  }

  Juego.puzle = { preparar, abrir };
}
