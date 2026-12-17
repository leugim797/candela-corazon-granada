// Aviso "al conseguir algo": una hoja arriba con lo conseguido, de una en una y solo con la escena a la vista.
{
  const DURACION = 3400; // lo que dura la animación de la hoja: 200 ms entra, 3 s quieta y 200 ms sale
  const PAUSA = 150;
  const conocidos = new Set(); // ids que ya se tenían: de ellos no se avisa
  let cola = [];
  let enPantalla = null;
  let reloj = null; // mientras corre, hay un aviso a la vista o la pausa de después
  let escenaALaVista = false;

  const region = () => document.getElementById('avisoLogro');
  const crear = (etiqueta, propiedades) => Object.assign(document.createElement(etiqueta), propiedades);

  function hojaDe({ nombre, esObjeto, imagen, prueba, codigo }) {
    // El nombre va donde el guion pone «…».
    const [antes, despues] = (esObjeto ? '… se ha añadido al inventario' : 'Nueva pista en el cuaderno: …').split('…');
    const frase = crear('span', {});
    frase.append(antes, crear('b', { textContent: nombre }), despues);
    const hoja = crear('div', { className: 'aviso-logro' });
    hoja.append(crear('img', { src: esObjeto ? imagen : 'assets/interfaz/icono-lapiz.webp', alt: '' }), frase,
      ...(prueba ? [crear('span', { className: 'etiqueta prueba', textContent: 'Prueba' })] : []),
      ...(codigo ? [crear('span', { className: 'etiqueta codigo', textContent: `Código ${codigo}/3` })] : []));
    return hoja;
  }

  function quitar() {
    enPantalla = null;
    region().replaceChildren();
  }

  function parar() {
    clearTimeout(reloj);
    reloj = null;
    quitar();
  }

  function siguiente() {
    if (reloj || !escenaALaVista || !cola.length) return;
    enPantalla = cola.shift();
    region().replaceChildren(hojaDe(enPantalla));
    // La sintonía suena una vez, aunque el aviso se retire y vuelva.
    if (!enPantalla.sonado) Juego.sonido.sintonia(enPantalla.esObjeto ? 's02' : 's01');
    enPantalla.sonado = true;
    reloj = setTimeout(() => {
      quitar();
      reloj = setTimeout(() => {
        reloj = null;
        siguiente();
      }, PAUSA);
    }, DURACION);
  }

  // Al entrar en una partida (cargada o de prueba), lo que trae no es nuevo.
  function empezar(partida) {
    cola = [];
    parar();
    conocidos.clear();
    Juego.cuaderno.listarLogros(partida).forEach(({ id }) => conocidos.add(id));
    partida.pistas.forEach(id => conocidos.add(id));
  }

  function anotar(partida) {
    const apuntadas = partida.pistas.filter(id => !conocidos.has(id));
    // Una pista que solo se actualiza (las horas) no tiene aviso, pero suena igual. Si en la misma tanda
    // hay una pista con aviso, ya suena con él.
    if (apuntadas.length && !apuntadas.some(id => Juego.datos.cuaderno.pistas[id])) Juego.sonido.sintonia('s01');
    for (const logro of Juego.cuaderno.listarLogros(partida)) {
      if (conocidos.has(logro.id)) continue;
      conocidos.add(logro.id);
      cola.push(logro);
    }
    apuntadas.forEach(id => conocidos.add(id));
    siguiente();
  }

  // Si algo tapa la escena a medias, el aviso se retira y vuelve entero al regresar.
  function verEscena(aLaVista) {
    escenaALaVista = aLaVista;
    if (!aLaVista && enPantalla) {
      cola.unshift(enPantalla);
      parar();
    }
    siguiente();
  }

  Juego.avisoLogro = { empezar, anotar, verEscena };
}
