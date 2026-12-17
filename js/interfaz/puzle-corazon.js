// Área de juego del puzle 9: el Corazón con sus tres anillos (clic = un paso) y la palanca "Despertar".
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};

  // Deja ver el latido antes del aviso.
  const PAUSA_LATIDO = 1500;
  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);
  // Radio en px de cada anillo dibujado en p9-corazon (a 640 px de lado), de fuera adentro.
  const RADIOS = [205, 145, 87];

  // Imagen de cada pieza; las horas van en números romanos, escritos.
  function dibujoDe(anillo, pieza) {
    if (anillo === 'central') return crear('b', { textContent: pieza });
    const tipo = anillo === 'exterior' ? 'lugar' : 'simbolo';
    return crear('img', { src: `assets/puzles/p9-${tipo}-${pieza}.webp`, alt: '' });
  }

  Juego.areasPuzle[9] = ({ contenedor, partida, guardar, comentar, resuelto }) => {
    const { corazon } = Juego.puzles;
    const { anillos } = Juego.datos.puzles[9];
    let enMarcha = null;

    // Se actualiza sin repintar para no perder el foco y para que se vea girar.
    function marcar() {
      const pasos = corazon.pasosDe(partida);
      const arriba = corazon.piezasArriba(partida);
      anillos.forEach(({ nombre, piezas, inicio }, indice) => {
        const boton = contenedor.querySelectorAll('.anillo')[indice];
        const elegida = piezas.find(pieza => pieza.id === arriba[indice]);
        boton.setAttribute('aria-label', `${nombre}: ${elegida.nombre}`);
        boton.querySelectorAll('.pieza-anillo').forEach((hueco, orden) => {
          // El ángulo se acumula: así siempre gira hacia el mismo lado.
          hueco.style.setProperty('--angulo', `${(orden - inicio + pasos[indice]) * 360 / piezas.length}deg`);
          hueco.classList.toggle('arriba', piezas[orden].id === elegida.id);
        });
      });
    }

    function girar(indice) {
      if (enMarcha) return;
      corazon.girar(partida, indice);
      guardar();
      contenedor.classList.remove('latido-debil');
      comentar('');
      marcar();
    }

    function anillo({ id, piezas }, indice) {
      const boton = crear('button', { type: 'button', className: `anillo ${id}` });
      boton.style.setProperty('--radio', `${RADIOS[indice]}px`);
      boton.append(...piezas.map(pieza => {
        const hueco = crear('span', { className: 'pieza-anillo' });
        hueco.append(dibujoDe(id, pieza.id));
        return hueco;
      }));
      boton.addEventListener('click', () => girar(indice));
      return boton;
    }

    function despertar() {
      if (enMarcha) return;
      const resultado = corazon.comprobar(partida);
      guardar();
      if (resultado !== 'resuelto') {
        // Se quita y se pone para que el latido débil se repita en cada fallo.
        contenedor.classList.remove('latido-debil');
        void contenedor.offsetWidth;
        contenedor.classList.add('latido-debil');
        comentar(resultado);
        return;
      }
      contenedor.classList.add('latido');
      enMarcha = setTimeout(() => {
        enMarcha = null;
        resuelto();
      }, PAUSA_LATIDO);
    }

    function pintar() {
      contenedor.className = 'area-corazon';
      const palanca = crear('button', { type: 'button', className: 'despertar' });
      palanca.append(crear('img', { src: 'assets/puzles/p9-palanca.webp', alt: '' }), crear('span', { textContent: 'Despertar' }));
      palanca.addEventListener('click', despertar);
      contenedor.replaceChildren(crear('i', { className: 'gema' }), ...anillos.map(anillo), palanca);
      marcar();
    }

    // Sin `comprobar`: lo hace la palanca.
    return { pintar, ocupado: () => Boolean(enMarcha) };
  };
}
