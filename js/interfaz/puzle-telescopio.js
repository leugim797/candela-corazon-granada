// Área de juego del puzle 4: vista por el ocular, ruedas de orientación y enfoque, y reloj de bolsillo.
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};

  // Ritmo de los destellos en milisegundos: un largo dura tres cortos.
  const UNIDAD = 300;
  const ENTRE_GRUPOS = 1200;
  const PAUSA_FINAL = 1500; // para ver entera la secuencia antes del aviso
  const ESCALA_VISTA = 0.5; // de px de la imagen a px de pantalla
  const GRADOS_POR_PASO = 30;
  const FUNDIDO = 600; // lo que dura `pasa-el-tiempo` en puzle.css; a la mitad la vista está tapada

  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);
  const imagen = (nombre, className) => crear('img', { src: `assets/puzles/p4-${nombre}.webp`, alt: '', className });

  Juego.areasPuzle[4] = ({ contenedor, partida, guardar, comentar, resuelto }) => {
    const { telescopio } = Juego.puzles;
    const { destellos, lecturas } = Juego.datos.puzles[4];
    let temporizador = null;
    let completado = false; // visto el ciclo entero: ya no se mueve nada hasta el aviso
    let piezas = null;
    let horaVista = null; // la hora a la que se está viendo la torre
    let horaPendiente = false; // elegida en la barra y sin soltar

    // Se anula siempre antes de mover, salir o reiniciar: un ciclo a medias no cuenta.
    function parar() {
      clearTimeout(temporizador);
      temporizador = null;
      piezas?.destello.classList.remove('encendido');
      piezas?.vista.classList.remove('pasa-el-tiempo');
    }

    function terminarCiclo() {
      if (!telescopio.anotarDestellos(partida)) return;
      completado = true;
      guardar();
      for (const control of contenedor.querySelectorAll('input')) control.disabled = true;
      temporizador = setTimeout(() => {
        temporizador = null;
        resuelto();
      }, PAUSA_FINAL);
    }

    function destellar() {
      // Cada paso: encendido o no, y cuánto dura. Entre grupos la pausa es más larga.
      const pasos = destellos.flatMap(grupo => grupo.flatMap((largo, indice) =>
        [[true, largo * UNIDAD], [false, indice === grupo.length - 1 ? ENTRE_GRUPOS : UNIDAD]]));
      pasos.pop(); // tras el último destello ya está visto
      const seguir = indice => {
        if (indice === pasos.length) {
          piezas.destello.classList.remove('encendido');
          terminarCiclo();
          return;
        }
        const [encendido, duracion] = pasos[indice];
        piezas.destello.classList.toggle('encendido', encendido);
        temporizador = setTimeout(() => seguir(indice + 1), duracion);
      };
      temporizador = setTimeout(() => seguir(0), ENTRE_GRUPOS);
    }

    // Lleva lo elegido a los mandos y al reloj sin repintar, para no perder el arrastre ni el foco.
    function actualizarMandos() {
      const mandos = telescopio.mandosDe(partida);
      const hora = telescopio.horaDe(mandos.hora);
      const centro = telescopio.centroDe(mandos.orientacion);
      piezas.panorama.style.left = `${piezas.vista.clientWidth / 2 - centro * ESCALA_VISTA}px`;
      piezas.panorama.style.filter = `blur(${telescopio.desenfoqueDe(mandos.enfoque) * 2.5}px)`;
      for (const [mando, rueda] of Object.entries(piezas.ruedas)) {
        rueda.imagen.style.rotate = `${mandos[mando] * GRADOS_POR_PASO}deg`;
        rueda.control.value = mandos[mando];
      }
      piezas.controlHora.value = mandos.hora;
      piezas.controlHora.setAttribute('aria-valuetext', hora);
      piezas.hora.textContent = hora;
      const minutos = (22 * 60) + mandos.hora * 15;
      piezas.agujaHoras.style.rotate = `${(minutos % 720) / 2}deg`;
      piezas.agujaMinutos.style.rotate = `${(minutos % 60) * 6}deg`;
    }

    // La torre tal como se ve ahora, con su comentario y, si toca, los destellos.
    function mostrarVista() {
      const estado = telescopio.estado(partida);
      horaVista = telescopio.mandosDe(partida).hora;
      piezas.oscuridad.hidden = horaVista === telescopio.MANDOS.hora.solucion;
      // El ritmo también se cuenta a quien no ve los destellos.
      piezas.aviso.textContent = estado === 'destellos' ? lecturas.destellos : '';
      comentar(estado === 'buscando' ? null : estado);
      if (estado === 'destellos') destellar();
    }

    // Al soltar la hora pasa el tiempo: la vista cambia tapada y los destellos empiezan ya destapada.
    function esperarHora() {
      if (!horaPendiente) return;
      parar();
      horaPendiente = false;
      // De vuelta a la hora que ya se veía no ha pasado el tiempo.
      if (telescopio.mandosDe(partida).hora === horaVista) {
        mostrarVista();
        return;
      }
      void piezas.vista.offsetWidth; // reinicia la animación si se confirma otra vez a medias
      piezas.vista.classList.add('pasa-el-tiempo');
      temporizador = setTimeout(() => {
        piezas.oscuridad.hidden = telescopio.mandosDe(partida).hora === telescopio.MANDOS.hora.solucion;
        temporizador = setTimeout(() => {
          piezas.vista.classList.remove('pasa-el-tiempo');
          mostrarVista();
        }, FUNDIDO / 2);
      }, FUNDIDO / 2);
    }

    function mover(mando, valor) {
      if (completado) return;
      const antes = telescopio.mandosDe(partida)[mando];
      telescopio.mover(partida, mando, valor);
      if (telescopio.mandosDe(partida)[mando] === antes) return;
      guardar();
      parar();
      actualizarMandos();
      // Mientras se arrastra la hora solo avanza el reloj: la torre espera a que se suelte.
      horaPendiente = mando === 'hora';
      if (horaPendiente) {
        piezas.aviso.textContent = '';
        comentar(null);
      } else mostrarVista();
    }

    function deslizador(mando, nombre) {
      const control = crear('input', { type: 'range', min: 0, max: telescopio.MANDOS[mando].max, step: 1 });
      control.dataset.mando = mando;
      control.setAttribute('aria-label', nombre);
      control.addEventListener('input', () => mover(mando, Number(control.value)));
      return control;
    }

    // La rueda se gira arrastrando a su alrededor; la barra de debajo sirve para clic y teclado.
    function rueda(mando, nombre) {
      const dibujo = imagen('rueda', 'rueda-mando');
      dibujo.draggable = false;
      let anterior = null;
      let acumulado = 0;
      const anguloDe = ({ clientX, clientY }) => {
        const caja = dibujo.getBoundingClientRect();
        return Math.atan2(clientY - caja.top - caja.height / 2, clientX - caja.left - caja.width / 2) * 180 / Math.PI;
      };
      dibujo.addEventListener('pointerdown', evento => {
        if (evento.button !== 0) return;
        anterior = anguloDe(evento);
        acumulado = 0;
        dibujo.setPointerCapture(evento.pointerId);
      });
      dibujo.addEventListener('pointermove', evento => {
        if (anterior === null) return;
        const actual = anguloDe(evento);
        acumulado += ((actual - anterior + 540) % 360) - 180;
        anterior = actual;
        const pasos = Math.trunc(acumulado / GRADOS_POR_PASO);
        if (!pasos) return;
        acumulado -= pasos * GRADOS_POR_PASO;
        mover(mando, telescopio.mandosDe(partida)[mando] + pasos);
      });
      for (const fin of ['pointerup', 'pointercancel']) dibujo.addEventListener(fin, () => { anterior = null; });
      const control = deslizador(mando, nombre);
      const caja = crear('label', { className: 'mando' });
      caja.append(crear('span', { textContent: nombre }), dibujo, control);
      return { caja, imagen: dibujo, control };
    }

    function pintar() {
      parar();
      completado = false;
      const vista = crear('div', { className: 'vista-telescopio' });
      vista.setAttribute('role', 'img');
      vista.setAttribute('aria-label', lecturas.vista);
      const panorama = crear('div', { className: 'panorama' });
      const oscuridad = crear('div', { className: 'oscuridad' });
      const destello = crear('div', { className: 'destello' });
      panorama.append(imagen('vista'), oscuridad, destello);
      vista.append(panorama);

      const orientacion = rueda('orientacion', 'Orientación');
      const enfoque = rueda('enfoque', 'Enfoque');
      const reloj = crear('div', { className: 'reloj-bolsillo' });
      const agujaHoras = crear('i', { className: 'horaria' });
      const agujaMinutos = crear('i', { className: 'minutera' });
      reloj.append(imagen('reloj-bolsillo'), agujaHoras, agujaMinutos);
      const controlHora = deslizador('hora', 'Esperar hasta las…');
      // `change` es soltar o confirmar; los otros cubren el arrastre que vuelve a donde empezó, sin `change`.
      for (const fin of ['change', 'pointerup', 'blur']) controlHora.addEventListener(fin, esperarHora);
      const hora = crear('output', {});
      const selectorHora = crear('label', { className: 'mando' });
      selectorHora.append(crear('span', { textContent: 'Esperar hasta las…' }), hora, controlHora);

      const aviso = crear('p', { className: 'solo-lectores' });
      aviso.setAttribute('aria-live', 'polite');
      piezas = { vista, panorama, oscuridad, destello, ruedas: { orientacion, enfoque }, controlHora, hora,
        agujaHoras, agujaMinutos, aviso };
      contenedor.className = 'area-telescopio';
      contenedor.replaceChildren(vista, imagen('ocular', 'ocular'), orientacion.caja, enfoque.caja, reloj,
        selectorHora, aviso);
      horaPendiente = false;
      actualizarMandos();
      mostrarVista();
    }

    // Sin `comprobar`: se resuelve solo. Durante la pausa final no se sale ni se reinicia.
    return { pintar, cerrar: parar, ocupado: () => completado };
  };
}
