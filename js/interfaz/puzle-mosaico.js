// Área de juego del puzle 6: el mosaico de 4x4 sobre el muro y la bandeja de baldosas (assets/puzles/).
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};

  // En px del área (864×464): esquina del mosaico, lado de una baldosa y esquina de la bandeja.
  const MOSAICO = [128, 24];
  const LADO = 104;
  const BANDEJA = [612, 18];
  const PASO_BANDEJA = [112, 108];
  const DURACION_BRILLO = 1800;

  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);

  function colocarEn(elemento, [x, y]) {
    Object.assign(elemento.style, { left: `${x}px`, top: `${y}px`, width: `${LADO}px`, height: `${LADO}px` });
    return elemento;
  }

  const enElMuro = ([fila, columna]) => `Fila ${fila}, columna ${columna}`;

  const esquinaDe = sitio => [MOSAICO[0] + (sitio[1] - 1) * LADO, MOSAICO[1] + (sitio[0] - 1) * LADO];

  Juego.areasPuzle[6] = ({ contenedor, partida, guardar, comentar, resuelto }) => {
    const { mosaico } = Juego.puzles;
    let arrastre = null;
    let trasArrastre = false; // el clic que sigue a un arrastre no gira
    let enMarcha = null; // temporizador del resplandor

    function repintar(foco) {
      pintar();
      contenedor.querySelector(`[data-baldosa="${foco}"]`)?.focus();
    }

    function hecho(baldosa) {
      comentar(null);
      guardar();
      repintar(baldosa);
    }

    // Coordenadas del puntero dentro del área, deshaciendo el escalado del lienzo.
    function puntoArea({ clientX, clientY }) {
      const caja = contenedor.getBoundingClientRect();
      return [(clientX - caja.left) * contenedor.offsetWidth / caja.width,
        (clientY - caja.top) * contenedor.offsetHeight / caja.height];
    }

    const huecoEn = ([x, y]) => mosaico.HUECOS_LIBRES.find(hueco => {
      const [izquierda, arriba] = esquinaDe(hueco);
      return x >= izquierda && x < izquierda + LADO && y >= arriba && y < arriba + LADO;
    });

    // Con teclado, las flechas llevan la baldosa de la bandeja a los huecos vacíos y vuelta.
    function moverConFlechas(baldosa, paso) {
      const huecos = mosaico.colocadasDe(partida);
      const destinos = [null, ...mosaico.HUECOS_LIBRES.filter(hueco => !huecos[hueco] || huecos[hueco] === baldosa)];
      const actual = destinos.findIndex(hueco => hueco && huecos[hueco] === baldosa);
      const desde = Math.max(actual, 0);
      mosaico.mover(partida, baldosa, destinos[(desde + paso + destinos.length) % destinos.length]);
      hecho(baldosa);
    }

    // Clic gira; las sueltas, además, se arrastran. `movible` es false en las que venían puestas.
    // `donde` es lo que oye quien no ve la imagen.
    function hacerBaldosa(baldosa, esquina, movible, donde) {
      const elemento = colocarEn(crear('button', { type: 'button', className: 'baldosa' }), esquina);
      elemento.dataset.baldosa = baldosa;
      elemento.classList.toggle('movible', movible);
      elemento.setAttribute('aria-label', `${donde}, girada ${mosaico.giroDe(partida, baldosa)} grados`);
      const imagen = crear('img', { src: `assets/puzles/p6-baldosa-${baldosa}.webp`, alt: '', draggable: false });
      imagen.style.rotate = `${mosaico.giroDe(partida, baldosa)}deg`;
      elemento.append(imagen);

      elemento.addEventListener('pointerdown', evento => {
        trasArrastre = false;
        if (!movible || evento.button !== 0 || enMarcha) return;
        arrastre = { inicio: puntoArea(evento), movida: false };
        elemento.setPointerCapture(evento.pointerId);
      });
      elemento.addEventListener('pointermove', evento => {
        if (!arrastre) return;
        const [x, y] = puntoArea(evento);
        const [desdeX, desdeY] = arrastre.inicio;
        arrastre.movida ||= Math.hypot(x - desdeX, y - desdeY) > 6;
        if (!arrastre.movida) return;
        elemento.classList.add('arrastrada');
        elemento.style.translate = `${x - desdeX}px ${y - desdeY}px`;
      });
      // Soltar en un hueco coloca; fuera de todos devuelve la baldosa a la bandeja.
      elemento.addEventListener('pointerup', evento => {
        const movida = arrastre?.movida;
        arrastre = null;
        if (!movida) return;
        trasArrastre = true;
        mosaico.mover(partida, baldosa, huecoEn(puntoArea(evento)));
        hecho(baldosa);
      });
      elemento.addEventListener('pointercancel', () => { arrastre = null; repintar(baldosa); });

      elemento.addEventListener('click', evento => {
        // `detail` es 0 con teclado: eso nunca es la cola de un arrastre.
        if ((trasArrastre && evento.detail) || enMarcha) return;
        mosaico.girar(partida, baldosa);
        hecho(baldosa);
      });
      elemento.addEventListener('keydown', evento => {
        const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[evento.key];
        if (!paso || !movible || enMarcha) return;
        evento.preventDefault();
        moverConFlechas(baldosa, paso);
      });
      return elemento;
    }

    function pintar() {
      const huecos = mosaico.colocadasDe(partida);
      const colocadas = Object.values(huecos);
      const marcadas = Juego.puzles.pistasCompradas(partida, 6) >= Juego.puzles.PISTAS_POR_PUZLE
        ? mosaico.malGiradas(partida) : [];
      contenedor.className = 'area-mosaico';
      const bandeja = colocarEn(crear('div', { className: 'bandeja' }), [600, 12]);
      Object.assign(bandeja.style, { width: '240px', height: '440px' });
      contenedor.replaceChildren(
        bandeja,
        ...mosaico.HUECOS_LIBRES.filter(hueco => !huecos[hueco]).map(hueco => {
          const sitio = colocarEn(crear('div', { className: 'hueco-baldosa' }), esquinaDe(hueco));
          sitio.dataset.hueco = hueco;
          return sitio;
        }),
        ...mosaico.FIJAS.map(baldosa => {
          const elemento = hacerBaldosa(baldosa, esquinaDe(baldosa), false, enElMuro(baldosa));
          if (marcadas.includes(baldosa)) {
            elemento.classList.add('mal-girada');
            elemento.setAttribute('aria-description', 'Mal girada');
          }
          return elemento;
        }),
        ...Object.entries(huecos).map(([hueco, baldosa]) => hacerBaldosa(baldosa, esquinaDe(hueco), true, enElMuro(hueco))),
        // Cada suelta guarda su sitio en la bandeja, esté o no en ella.
        ...mosaico.SUELTAS.flatMap((baldosa, indice) => (colocadas.includes(baldosa) ? [] : [hacerBaldosa(baldosa,
          [BANDEJA[0] + (indice % 2) * PASO_BANDEJA[0], BANDEJA[1] + Math.floor(indice / 2) * PASO_BANDEJA[1]], true,
          `Bandeja, baldosa ${indice + 1}`)])),
      );
    }

    // Al resolver, la imagen entera brilla un momento antes del aviso.
    function comprobar() {
      if (enMarcha) return;
      const resultado = mosaico.comprobar(partida);
      if (resultado !== 'resuelto') {
        comentar(resultado);
        return;
      }
      guardar();
      comentar(null);
      const brillo = colocarEn(crear('div', { className: 'resplandor' }), MOSAICO);
      Object.assign(brillo.style, { width: `${4 * LADO}px`, height: `${4 * LADO}px` });
      contenedor.append(brillo);
      contenedor.classList.add('resuelto');
      enMarcha = setTimeout(() => {
        enMarcha = null;
        resuelto();
      }, DURACION_BRILLO);
    }

    function cerrar() {
      clearTimeout(enMarcha);
      enMarcha = null;
    }

    // Resuelto, no se sale ni se reinicia durante el brillo: se perdería el aviso.
    const ocupado = () => Boolean(enMarcha);

    // La tercera pista marca baldosas: hay que repintar al comprarla.
    return { pintar, comprobar, cerrar, ocupado, alComprarPista: pintar };
  };
}
