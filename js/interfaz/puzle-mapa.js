// Área de juego del puzle 2: lista de horas apuntadas a la izquierda y plano con ocho puntos que se unen.
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};

  // Octágono alrededor de la Alhambra, en px del plano (624×464); el primer punto queda a la izquierda.
  const CENTRO = [312, 232];
  const RADIO = 172;
  const PAUSA_ESTRELLA = 1800;

  const puntoDe = indice => {
    const angulo = (247.5 + 45 * indice) * Math.PI / 180;
    return [Math.round(CENTRO[0] + RADIO * Math.sin(angulo)), Math.round(CENTRO[1] - RADIO * Math.cos(angulo))];
  };
  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);

  Juego.areasPuzle[2] = ({ contenedor, partida, guardar, comentar, resuelto }) => {
    const { mapa } = Juego.puzles;
    const { lugares } = Juego.datos.puzles[2];
    let enMarcha = null; // pausa para ver la estrella antes del aviso

    // Solo se sabe lo que se ha oído: lo demás sale como "?".
    function listaHoras() {
      const sabidas = Object.fromEntries(Juego.cuaderno.horasApuntadas(partida).lugares);
      const lista = crear('ul', {});
      lista.append(...lugares.map(lugar => {
        const fila = crear('li', {});
        // "23:00 (según el periódico)": lo que va entre paréntesis baja a su propia línea.
        const [, hora, fuente] = /^(.*?)(?: (\(.*\)))?$/.exec(sabidas[lugar] ?? '?');
        const celdaHora = crear('b', { textContent: hora });
        if (fuente) celdaHora.append(crear('small', { textContent: fuente }));
        fila.append(crear('span', { textContent: lugar }), celdaHora);
        return fila;
      }));
      const columna = crear('div', { className: 'horas-mapa' });
      columna.append(crear('h2', { textContent: Juego.datos.cuaderno.pistas['horas-fallos'].nombre }), lista);
      return columna;
    }

    // Líneas entre puntos seguidos; resuelta, se cierra la estrella.
    function lineas(trazo, cerrada) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 624 464');
      svg.setAttribute('aria-hidden', 'true');
      const linea = document.createElementNS(svg.namespaceURI, cerrada ? 'polygon' : 'polyline');
      linea.setAttribute('points', trazo.map(lugar => puntoDe(lugares.indexOf(lugar)).join()).join(' '));
      svg.append(linea);
      return svg;
    }

    function pintar(cerrada = false) {
      const trazo = mapa.trazoDe(partida);
      const plano = crear('div', { className: 'plano' });
      plano.append(lineas(trazo, cerrada), ...lugares.map((lugar, indice) => {
        const [x, y] = puntoDe(indice);
        const orden = trazo.indexOf(lugar) + 1;
        const boton = crear('button', { type: 'button', className: 'punto-mapa' });
        boton.dataset.punto = indice;
        boton.setAttribute('aria-pressed', orden > 0);
        Object.assign(boton.style, { left: `${x}px`, top: `${y}px` });
        boton.append(crear('b', { textContent: orden || '' }), crear('span', { textContent: lugar }));
        boton.addEventListener('click', () => {
          if (enMarcha || !mapa.unir(partida, lugar)) return;
          comentar(null);
          guardar();
          pintar();
          contenedor.querySelector(`[data-punto="${indice}"]`).focus();
        });
        return boton;
      }));
      contenedor.className = cerrada ? 'area-mapa resuelto' : 'area-mapa';
      contenedor.replaceChildren(listaHoras(), plano);
    }

    function comprobar() {
      if (enMarcha) return;
      const resultado = mapa.comprobar(partida);
      if (resultado !== 'resuelto') {
        comentar(resultado);
        return;
      }
      comentar(null);
      guardar();
      pintar(true);
      enMarcha = setTimeout(() => {
        enMarcha = null;
        resuelto();
      }, PAUSA_ESTRELLA);
    }

    // Durante la pausa no se puede salir ni reiniciar: se perdería el aviso y el comentario de Candela.
    return { pintar: () => pintar(), comprobar, ocupado: () => Boolean(enMarcha) };
  };
}
