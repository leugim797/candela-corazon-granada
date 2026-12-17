// Área de juego del puzle 7: la fuente desde arriba, los doce leones en círculo y las seis casillas del orden.
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};

  // En minúscula aquí y en mayúsculas por CSS, como las marcas del reloj.
  const NUMERALES = 'xii i ii iii iv v vi vii viii ix x xi'.split(' ');
  // Deja ver el sexto león despierto antes del aviso.
  const PAUSA_FUENTE = 1800;
  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);
  const numeralDe = hora => NUMERALES[hora % 12].toUpperCase();

  Juego.areasPuzle[7] = ({ contenedor, partida, guardar, resuelto }) => {
    const { leones } = Juego.puzles;
    let enMarcha = null;

    // Se actualiza sin repintar para no perder el foco.
    function encender() {
      const despiertos = leones.despiertosDe(partida);
      for (const boton of contenedor.querySelectorAll('.leon')) {
        boton.setAttribute('aria-pressed', despiertos.includes(Number(boton.dataset.hora)));
      }
      contenedor.querySelectorAll('.casillas-leones li').forEach((casilla, orden) => {
        casilla.textContent = despiertos[orden] ? numeralDe(despiertos[orden]) : '';
      });
    }

    function pulsar(hora) {
      if (enMarcha) return;
      const resultado = leones.despertar(partida, hora);
      guardar();
      encender();
      if (resultado !== 'resuelto') return;
      enMarcha = setTimeout(() => {
        enMarcha = null;
        resuelto();
      }, PAUSA_FUENTE);
    }

    // Cada león mira hacia fuera; el chorro de agua gira con él.
    function leon(_, indice) {
      const hora = indice || 12;
      const boton = crear('button', { type: 'button', className: 'leon' });
      boton.dataset.hora = hora;
      boton.setAttribute('aria-label', `León de la hora ${numeralDe(hora)}`);
      boton.style.setProperty('--giro', `${indice * 30}deg`);
      boton.append(crear('img', { src: 'assets/puzles/p7-leon.webp', alt: '' }), crear('i', {}));
      boton.addEventListener('click', () => pulsar(hora));
      return boton;
    }

    function pintar() {
      const casillas = crear('ol', { className: 'casillas-leones' });
      casillas.setAttribute('aria-label', 'Orden de los leones');
      casillas.setAttribute('aria-live', 'polite');
      casillas.append(...leones.ORDEN.map(() => crear('li', {})));
      contenedor.className = 'area-leones';
      contenedor.replaceChildren(...NUMERALES.map(leon), casillas);
      encender();
    }

    // Sin `comprobar`: se resuelve solo al acertar el sexto león.
    return { pintar, ocupado: () => Boolean(enMarcha) };
  };
}
