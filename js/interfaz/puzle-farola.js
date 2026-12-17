// Área de juego del puzle 1: motor, farola, huecos y bandeja. Engranajes en imagen (assets/puzles/).
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};

  // Centros en px del área (864×464): dos vecinos distan la suma de sus radios, así engranan sobre el tablero.
  const EJES = {
    motor: [220, 320], farola: [517, 232],
    'arriba-1': [313, 227], 'arriba-2': [421, 205],
    'abajo-1': [290, 390], 'abajo-2': [399, 372], 'abajo-3': [502, 330],
  };
  // Radios primitivos (a media altura del diente), proporcionales a los de las imágenes.
  const RADIOS = { grande: 72, pequena: 39, mediana: 60, fijo: 60 };
  // Las cuatro imágenes salen a la misma escala y centradas en el eje: basta una para todas.
  const IMAGENES = {
    grande: ['grande', 320], pequena: ['pequeno', 187], mediana: ['roto', 274], fijo: ['mediano', 270],
  };
  const ESCALA_IMAGEN = .49;
  const NOMBRES_PIEZA = { grande: 'Pieza grande', pequena: 'Pieza pequeña', mediana: 'Pieza mediana rota' };
  const NOMBRES_HUECO = {
    'arriba-1': 'Hueco grande de arriba', 'arriba-2': 'Hueco pequeño de arriba',
    'abajo-1': 'Primer hueco de abajo', 'abajo-2': 'Hueco grande de abajo', 'abajo-3': 'Último hueco de abajo',
  };
  const BANDEJA = { grande: [786, 74], 'pequena-1': [786, 180], rota: [786, 284], 'pequena-2': [786, 394] };
  const ESCALA_BANDEJA = .7;
  const DURACION_GIRO = 1800;

  // Rueda de ese tamaño, centrada en su eje. La imagen no roba el puntero ni se arrastra por su cuenta.
  function ponerEngranaje(elemento, centro, tamano, escala = 1) {
    const [nombre, lado] = IMAGENES[tamano];
    elemento.append(Object.assign(document.createElement('img'),
      { src: `assets/puzles/p1-engranaje-${nombre}.webp`, alt: '', draggable: false }));
    return colocarEn(elemento, centro, lado * ESCALA_IMAGEN * escala);
  }

  function colocarEn(elemento, [x, y], lado) {
    Object.assign(elemento.style, { left: `${x - lado / 2}px`, top: `${y - lado / 2}px`, width: `${lado}px`, height: `${lado}px` });
    return elemento;
  }

  Juego.areasPuzle[1] = ({ contenedor, partida, guardar, comentar, resuelto }) => {
    const farola = Juego.puzles.farola;
    let elegida = null; // pieza cogida con clic o teclado, a la espera de hueco
    let arrastre = null;
    let trasArrastre = false; // el clic que sigue a un arrastre no cuenta
    let enMarcha = null; // temporizador de la animación de Comprobar

    const boton = (clase, nombre) => {
      const nuevo = Object.assign(document.createElement('button'), { type: 'button', className: clase });
      nuevo.setAttribute('aria-label', nombre);
      return nuevo;
    };

    function intentar(pieza, hueco) {
      const resultado = farola.colocar(partida, pieza, hueco);
      comentar(resultado === 'colocada' ? null : resultado);
      if (resultado === 'colocada') guardar();
    }

    function retirar(pieza) {
      farola.quitar(partida, pieza);
      guardar();
    }

    function repintar(focoPieza) {
      elegida = null;
      pintar();
      contenedor.querySelector(`[data-pieza="${focoPieza}"]`)?.focus();
    }

    // Coordenadas del puntero dentro del área, deshaciendo el escalado del lienzo.
    function puntoArea({ clientX, clientY }) {
      const caja = contenedor.getBoundingClientRect();
      return [(clientX - caja.left) * contenedor.offsetWidth / caja.width,
        (clientY - caja.top) * contenedor.offsetHeight / caja.height];
    }

    function huecoEn([x, y]) {
      return Object.keys(farola.HUECOS).find(hueco => {
        const [ejeX, ejeY] = EJES[hueco];
        return Math.hypot(x - ejeX, y - ejeY) <= RADIOS[farola.HUECOS[hueco]];
      });
    }

    function hacerPieza(pieza, centro, escala, colocada) {
      const tamano = farola.PIEZAS[pieza];
      const elemento = ponerEngranaje(boton(`pieza ${tamano}`, NOMBRES_PIEZA[tamano]), centro, tamano, escala);
      elemento.dataset.pieza = pieza;
      elemento.classList.toggle('elegida', pieza === elegida);

      elemento.addEventListener('pointerdown', evento => {
        trasArrastre = false;
        if (evento.button !== 0 || enMarcha) return;
        arrastre = { inicio: puntoArea(evento), movida: false };
        elemento.setPointerCapture(evento.pointerId);
      });
      elemento.addEventListener('pointermove', evento => {
        if (!arrastre) return;
        const [x, y] = puntoArea(evento);
        const [desdeX, desdeY] = arrastre.inicio;
        arrastre.movida ||= Math.hypot(x - desdeX, y - desdeY) > 6;
        if (arrastre.movida) {
          elemento.classList.add('arrastrada');
          elemento.style.translate = `${x - desdeX}px ${y - desdeY}px`;
        }
      });
      // Soltar en un hueco coloca; soltar fuera de todos devuelve la pieza a la bandeja.
      elemento.addEventListener('pointerup', evento => {
        const movida = arrastre?.movida;
        arrastre = null;
        if (!movida) return;
        trasArrastre = true;
        const hueco = huecoEn(puntoArea(evento));
        if (hueco) intentar(pieza, hueco);
        else if (colocada) retirar(pieza);
        repintar(pieza);
      });
      elemento.addEventListener('pointercancel', () => { arrastre = null; repintar(pieza); });

      // Sin arrastrar (ratón o teclado): clic en la pieza y clic en el hueco; clic en una colocada la quita.
      elemento.addEventListener('click', evento => {
        // `detail` es 0 con teclado: eso nunca es la cola de un arrastre.
        if ((trasArrastre && evento.detail) || enMarcha) return;
        if (colocada) {
          retirar(pieza);
          repintar(pieza);
        } else if (pieza === 'rota') {
          comentar('rota');
        } else {
          elegida = elegida === pieza ? null : pieza;
          contenedor.querySelectorAll('.pieza').forEach(otra => otra.classList.toggle('elegida', otra.dataset.pieza === elegida));
        }
      });
      elemento.addEventListener('contextmenu', evento => {
        evento.preventDefault();
        if (!colocada || enMarcha) return;
        retirar(pieza);
        repintar(pieza);
      });
      return elemento;
    }

    function rueda(id) {
      const elemento = ponerEngranaje(document.createElement('div'), EJES[id], 'fijo');
      elemento.className = `rueda ${id}`;
      elemento.dataset.eje = id;
      return elemento;
    }

    // Flecha de sentido sobre un eje.
    function flecha(id, sentido) {
      const [x, y] = EJES[id];
      const marca = Object.assign(document.createElement('span'), { className: 'sentido', textContent: sentido > 0 ? '↻' : '↺' });
      marca.dataset.sentido = id;
      marca.setAttribute('aria-hidden', 'true');
      Object.assign(marca.style, { left: `${x - 18}px`, top: `${y - 18}px` });
      return marca;
    }

    function pintar() {
      const huecos = farola.huecosDe(partida);
      const colocadas = Object.values(huecos);
      contenedor.className = 'area-farola';
      contenedor.replaceChildren(
        rueda('motor'), rueda('farola'),
        ...Object.entries(farola.HUECOS).filter(([hueco]) => !huecos[hueco]).map(([hueco, tamano]) => {
          const sitio = colocarEn(boton(`hueco-pieza ${tamano}`, NOMBRES_HUECO[hueco]), EJES[hueco], 2 * RADIOS[tamano] - 10);
          sitio.dataset.hueco = hueco;
          sitio.addEventListener('click', () => {
            if (!elegida || enMarcha) return;
            const pieza = elegida;
            intentar(pieza, hueco);
            repintar(pieza);
          });
          return sitio;
        }),
        ...Object.entries(huecos).map(([hueco, pieza]) => hacerPieza(pieza, EJES[hueco], 1, true)),
        ...Object.keys(farola.PIEZAS).filter(pieza => !colocadas.includes(pieza))
          .map(pieza => hacerPieza(pieza, BANDEJA[pieza], ESCALA_BANDEJA, false)),
        flecha('motor', 1),
      );
    }

    // Todo lo que mueve el motor gira y enseña su sentido; después se sabe el resultado.
    function comprobar() {
      if (enMarcha) return;
      comentar(null);
      const huecos = farola.huecosDe(partida);
      const sentidos = farola.giros(huecos);
      pintar();
      for (const [eje, sentido] of Object.entries(sentidos)) {
        if (!sentido) continue;
        const elemento = huecos[eje]
          ? contenedor.querySelector(`[data-pieza="${huecos[eje]}"]`)
          : contenedor.querySelector(`[data-eje="${eje}"]`);
        elemento.classList.add(sentido > 0 ? 'gira-horario' : 'gira-antihorario');
        if (eje !== 'motor') contenedor.append(flecha(eje, sentido));
      }
      const resultado = farola.comprobar(partida);
      if (resultado === 'resuelto') guardar();
      contenedor.classList.add(resultado);
      enMarcha = setTimeout(() => {
        enMarcha = null;
        if (resultado === 'resuelto') resuelto();
        else comentar(resultado);
      }, DURACION_GIRO);
    }

    // Al salir o reiniciar: se suelta la pieza cogida y se corta la animación.
    function cerrar() {
      clearTimeout(enMarcha);
      enMarcha = null;
      elegida = null;
    }

    // Resuelta, no se sale ni se reinicia durante el giro: se perdería el aviso.
    const ocupado = () => Boolean(enMarcha) && contenedor.classList.contains('resuelto');

    return { pintar, comprobar, cerrar, ocupado };
  };
}
