// Área de juego del puzle 8: cuatro manómetros arriba y debajo las cuatro válvulas con su placa.
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};

  // Deja ver las cuatro agujas en verde antes del aviso.
  const PAUSA_VAPOR = 1200;
  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);
  // Esfera dibujada sobre la imagen (256×256): tres zonas y la aguja, con centro en (128, 113).
  const ESFERA = `<svg viewBox="0 0 256 256" aria-hidden="true">
    <path class="zona-baja" d="M82 113 A46 46 0 0 1 105 73.2"/>
    <path class="zona-correcta" d="M105 73.2 A46 46 0 0 1 151 73.2"/>
    <path class="zona-alta" d="M151 73.2 A46 46 0 0 1 174 113"/>
    <g class="aguja"><path d="M128 71 L133 113 L123 113 Z"/><circle cx="128" cy="113" r="8"/></g>
  </svg>`;

  Juego.areasPuzle[8] = ({ contenedor, partida, guardar, resuelto }) => {
    const { valvulas } = Juego.puzles;
    let enMarcha = null;
    let giros = {}; // grados acumulados de cada volante, para que siempre gire hacia el mismo lado

    // Se actualiza sin repintar para no perder el foco.
    function marcar() {
      valvulas.nivelesDe(partida).forEach((nivel, indice) => {
        const manometro = contenedor.querySelectorAll('.manometro')[indice];
        manometro.setAttribute('aria-label', `Manómetro ${indice + 1}: ${valvulas.NIVELES[nivel]}`);
        manometro.querySelector('.aguja').style.rotate = `${(nivel - 1) * 60}deg`;
      });
    }

    function girar(letra, boton) {
      if (enMarcha) return;
      const resultado = valvulas.girar(partida, letra);
      guardar();
      giros[letra] += 120;
      boton.querySelector('img').style.rotate = `${giros[letra]}deg`;
      marcar();
      if (resultado !== 'resuelto') return;
      enMarcha = setTimeout(() => {
        enMarcha = null;
        resuelto();
      }, PAUSA_VAPOR);
    }

    function manometro(_, indice) {
      const figura = crear('div', { className: 'manometro' });
      figura.setAttribute('role', 'img');
      figura.innerHTML = ESFERA;
      figura.prepend(crear('img', { src: 'assets/puzles/p8-manometro.webp', alt: '' }));
      figura.append(crear('b', { textContent: indice + 1 }));
      figura.style.left = `${12 + indice * 216}px`;
      return figura;
    }

    function valvula(letra, indice) {
      const [uno, otro] = valvulas.PLACAS[letra];
      const boton = crear('button', { type: 'button', className: 'valvula' });
      boton.dataset.valvula = letra;
      boton.setAttribute('aria-label', `Válvula ${letra}, placa: ${uno} y ${otro}`);
      const volante = crear('img', { src: 'assets/puzles/p8-valvula.webp', alt: '' });
      volante.style.rotate = `${giros[letra]}deg`;
      boton.append(volante, crear('b', { textContent: letra }), crear('span', { textContent: `${uno} · ${otro}` }));
      boton.style.left = `${28 + indice * 216}px`;
      boton.addEventListener('click', () => girar(letra, boton));
      return boton;
    }

    function pintar() {
      const letras = Object.keys(valvulas.VALVULAS);
      const vueltas = valvulas.vueltasDe(partida);
      giros = Object.fromEntries(letras.map(letra => [letra, vueltas[letra] * 120]));
      contenedor.className = 'area-valvulas';
      contenedor.replaceChildren(...letras.map(manometro), ...letras.map(valvula));
      marcar();
    }

    // Sin `comprobar`: se resuelve solo al quedar los cuatro en verde.
    return { pintar, ocupado: () => Boolean(enMarcha) };
  };
}
