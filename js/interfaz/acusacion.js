// Pantalla de la acusación: Leandro y su afirmación a la izquierda, la lista de pruebas a la derecha.
{
  globalThis.Juego ??= {};
  const porId = id => document.getElementById(id);
  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);

  let elegida = null;

  function elegir(prueba, boton) {
    elegida = prueba.id;
    for (const otro of porId('listaPruebas').querySelectorAll('.prueba')) otro.setAttribute('aria-pressed', otro === boton);
    porId('detallePrueba').replaceChildren(crear('b', { textContent: `${prueba.nombre}.` }), ` ${prueba.texto}`);
    porId('detallePrueba').hidden = false;
    porId('botonPresentar').disabled = false;
  }

  function crearPrueba(prueba) {
    const boton = crear('button', { type: 'button', className: 'prueba' });
    boton.dataset.prueba = prueba.id;
    if (prueba.falta) {
      boton.disabled = true;
      boton.textContent = 'Prueba no encontrada';
    } else {
      boton.textContent = prueba.nombre;
      boton.setAttribute('aria-pressed', 'false');
      boton.addEventListener('click', () => elegir(prueba, boton));
    }
    return boton;
  }

  function engranaje(entero) {
    return crear('img', { src: 'assets/objetos/engranaje.webp', className: entero ? '' : 'perdido',
      alt: entero ? 'Engranaje de credibilidad' : 'Engranaje de credibilidad perdido' });
  }

  function pintar(acusacion, credibilidad) {
    const { numero, total, expresion, afirma } = acusacion.momento();
    elegida = null;
    porId('momentoAcusacion').textContent = `Momento ${numero} de ${total}`;
    porId('engranajesCredibilidad').replaceChildren(
      ...Array.from({ length: Juego.datos.acusacion.credibilidad }, (_, indice) => engranaje(indice < credibilidad)));
    porId('retratoAcusado').src = Juego.dialogo.rutaRetrato('leandro', expresion);
    porId('afirmacion').textContent = afirma;
    porId('listaPruebas').replaceChildren(...acusacion.pruebas().map(crearPrueba));
    porId('detallePrueba').hidden = true;
    porId('botonPresentar').disabled = true;
    porId('listaPruebas').querySelector('.prueba:enabled')?.focus();
  }

  function preparar({ presentar }) {
    porId('botonPresentar').addEventListener('click', () => {
      if (elegida) presentar(elegida);
    });
  }

  Juego.pantallaAcusacion = { preparar, pintar };
}
