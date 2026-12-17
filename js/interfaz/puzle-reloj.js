// Área de juego del puzle 3: el reloj de cerca, sus dos agujas, la lente sobre la esfera y la cadena.
{
  globalThis.Juego ??= {};
  Juego.areasPuzle ??= {};

  // En minúscula y en mayúsculas por CSS: son marcas grabadas, no texto del guion.
  const NUMERALES = 'xii i ii iii iv v vi vii viii ix x xi'.split(' ');
  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);

  Juego.areasPuzle[3] = ({ contenedor, partida, guardar, comentar, resuelto }) => {
    const { reloj } = Juego.puzles;

    function poner(hora, minutos) {
      const antes = reloj.horaDe(partida);
      reloj.poner(partida, hora, minutos);
      const ahora = reloj.horaDe(partida);
      if (antes.hora === ahora.hora && antes.minutos === ahora.minutos) return;
      comentar(null);
      guardar();
      girarAgujas();
    }

    // Se mueven sin repintar para no perder el arrastre ni el foco.
    function girarAgujas() {
      const { hora, minutos } = reloj.horaDe(partida);
      const horas = contenedor.querySelector('.aguja.horas');
      const minutero = contenedor.querySelector('.aguja.minutos');
      horas.style.rotate = `${(hora % 12) * 30 + minutos / 2}deg`;
      horas.setAttribute('aria-label', `Aguja de las horas: ${hora}`);
      minutero.style.rotate = `${minutos * 6}deg`;
      minutero.setAttribute('aria-label', `Aguja de los minutos: ${minutos}`);
    }

    // La de las horas salta de hora en hora; la de los minutos, de cuarto en cuarto.
    function aguja(clase, cuantas, mover) {
      const boton = crear('button', { type: 'button', className: `aguja ${clase}` });
      let arrastrando = false;
      boton.addEventListener('pointerdown', evento => {
        if (evento.button !== 0) return;
        arrastrando = true;
        boton.setPointerCapture(evento.pointerId);
      });
      boton.addEventListener('pointermove', evento => {
        if (!arrastrando) return;
        const caja = boton.parentElement.getBoundingClientRect();
        const giro = Math.atan2(evento.clientX - caja.left - caja.width / 2, caja.top + caja.height / 2 - evento.clientY);
        mover.hasta(Math.round((giro / (2 * Math.PI)) * cuantas + cuantas) % cuantas);
      });
      boton.addEventListener('pointerup', () => { arrastrando = false; });
      boton.addEventListener('pointercancel', () => { arrastrando = false; });
      boton.addEventListener('keydown', evento => {
        const paso = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[evento.key];
        if (!paso) return;
        evento.preventDefault();
        mover.paso(paso);
      });
      return boton;
    }

    // Las marcas solo se ven dentro del círculo de la lente, que sigue al puntero (o enteras con el foco).
    function esfera() {
      const caja = crear('div', { className: 'esfera', tabIndex: 0 });
      caja.setAttribute('role', 'group');
      caja.setAttribute('aria-label', 'Esfera del reloj');
      const marcas = crear('div', { className: 'marcas' });
      marcas.setAttribute('aria-hidden', 'true');
      marcas.append(...NUMERALES.map((numeral, indice) => {
        const marca = crear('span', { textContent: numeral });
        marca.style.rotate = `${indice * 30}deg`;
        return marca;
      }));
      caja.addEventListener('pointermove', evento => {
        const limites = caja.getBoundingClientRect();
        const escala = caja.offsetWidth / limites.width;
        caja.style.setProperty('--lente-x', `${(evento.clientX - limites.left) * escala}px`);
        caja.style.setProperty('--lente-y', `${(evento.clientY - limites.top) * escala}px`);
      });
      caja.addEventListener('pointerleave', () => caja.removeAttribute('style'));

      const actual = () => reloj.horaDe(partida);
      caja.append(marcas,
        aguja('minutos', 4, {
          hasta: cuarto => poner(actual().hora, cuarto * 15),
          paso: paso => poner(actual().hora, actual().minutos + paso * 15),
        }),
        aguja('horas', 12, {
          hasta: hora => poner(hora, actual().minutos),
          paso: paso => poner(actual().hora + paso, actual().minutos),
        }));
      return caja;
    }

    function comprobar() {
      const resultado = reloj.comprobar(partida);
      if (resultado !== 'resuelto') {
        comentar(resultado);
        return;
      }
      guardar();
      resuelto();
    }

    function pintar() {
      const cadena = crear('button', { type: 'button', className: 'cadena' });
      cadena.setAttribute('aria-label', 'Tirar de la cadena');
      cadena.addEventListener('click', comprobar);
      contenedor.className = 'area-reloj';
      contenedor.replaceChildren(esfera(), cadena);
      girarAgujas();
    }

    return { pintar, comprobar };
  };
}
