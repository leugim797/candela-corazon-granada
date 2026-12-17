// Interfaz del cuaderno y del mapa: solo pintan; lo que cambia la partida se avisa a app.js.
{
  const porId = id => document.getElementById(id);
  const PESTANAS = ['pistas', 'personajes', 'codigo', 'notas'];
  let partida = null;
  let avisos = null; // { guardar, viajar(destino) }, lo pone app.js
  let pistaElegida = null;
  let fichaElegida = 0;
  let lugarElegido = null;

  function crear(etiqueta, propiedades = {}, hijos = []) {
    const elemento = Object.assign(document.createElement(etiqueta), propiedades);
    elemento.append(...hijos);
    return elemento;
  }
  const parrafo = (className, textContent) => crear('p', { className, textContent });

  function filaPista({ id, nombre, prueba, codigo, nueva }) {
    const etiquetas = [
      ...(prueba ? [crear('span', { className: 'etiqueta prueba', textContent: 'Prueba' })] : []),
      ...(codigo ? [crear('span', { className: 'etiqueta codigo', textContent: `Código ${codigo}/3` })] : []),
      ...(nueva ? [crear('span', { className: 'etiqueta nueva', textContent: 'Nueva' })] : []),
    ];
    const fila = crear('button', { type: 'button', className: 'fila' },
      [crear('span', { textContent: nombre }), crear('span', { className: 'etiquetas' }, etiquetas)]);
    fila.dataset.pista = id;
    fila.setAttribute('aria-pressed', String(id === pistaElegida));
    fila.addEventListener('click', () => {
      pistaElegida = id;
      if (Juego.cuaderno.mirarPista(partida, id)) avisos.guardar();
      pintarPistas();
      porId('listaPistas').querySelector(`[data-pista="${id}"]`).focus();
    });
    return fila;
  }

  // El detalle solo sale al pulsar una pista: así "Nueva" dura hasta que se mira de verdad.
  function detalleDe(pista) {
    const esHoras = pista.id === 'horas-fallos';
    const horas = esHoras ? Juego.cuaderno.horasApuntadas(partida) : null;
    return [
      crear('h3', { textContent: pista.nombre }),
      ...(esHoras ? [crear('ul', { className: 'horas' },
        horas.lugares.map(([lugar, hora]) => crear('li', { textContent: `${lugar}: ${hora}` })))] : []),
      ...(pista.ritmo ? [dibujoRitmo()] : []),
      ...(pista.dibujo ? [imagenDe(pista)] : []),
      ...(pista.texto ? [parrafo('', pista.texto)] : []),
      ...(esHoras ? horas.donde : pista.donde ? [pista.donde] : []).map(texto => parrafo('procedencia', texto)),
      ...(pista.prueba ? [parrafo('aviso-prueba', 'Sirve como prueba en la acusación final.')] : []),
    ];
  }

  // La imagen de una pista se pinta con CSS; para los lectores de pantalla es una imagen con su nombre.
  function imagenDe({ dibujo, nombre }) {
    const imagen = crear('div', { className: dibujo });
    imagen.setAttribute('role', 'img');
    imagen.setAttribute('aria-label', nombre);
    return imagen;
  }

  // El ritmo de la torre, dibujado: una raya larga o corta por destello y un hueco entre grupos.
  function dibujoRitmo() {
    const { destellos, lecturas } = Juego.datos.puzles[4];
    const dibujo = crear('div', { className: 'ritmo' }, destellos.map(grupo =>
      crear('span', {}, grupo.map(largo => crear('i', { className: largo > 1 ? 'larga' : '' })))));
    dibujo.setAttribute('role', 'img');
    dibujo.setAttribute('aria-label', lecturas.destellos);
    return dibujo;
  }

  function pintarPistas() {
    const pistas = Juego.cuaderno.listarPistas(partida);
    porId('cuentaPistas').textContent = `${pistas.length} ${pistas.length === 1 ? 'descubierta' : 'descubiertas'}`;
    porId('listaPistas').replaceChildren(...pistas.map(filaPista));
    const elegida = pistas.find(pista => pista.id === pistaElegida);
    porId('detallePista').replaceChildren(...(elegida ? detalleDe(elegida) : []));
  }

  // Ocho casillas siempre; las que tienen objeto se pueden pulsar para leer qué es.
  function pintarInventario() {
    const objetos = partida.inventario.filter(id => Juego.datos.cuaderno.objetos[id]);
    porId('textoObjeto').replaceChildren();
    porId('casillas').replaceChildren(...Array.from({ length: Math.max(8, objetos.length) }, (_, posicion) => {
      const id = objetos[posicion];
      if (!id) return crear('span', { className: 'casilla vacia' });
      const { nombre, imagen, texto } = Juego.datos.cuaderno.objetos[id];
      const casilla = crear('button', { type: 'button', className: 'casilla' }, [crear('img', { src: imagen, alt: nombre })]);
      casilla.dataset.objeto = id;
      casilla.addEventListener('click', () => {
        porId('casillas').querySelectorAll('button').forEach(otra => otra.setAttribute('aria-pressed', String(otra === casilla)));
        porId('textoObjeto').replaceChildren(crear('b', { textContent: `${nombre}. ` }), texto ?? '');
      });
      return casilla;
    }));
  }

  // Frase de la ficha; la tachada lleva una raya a lápiz (SVG) y se sigue leyendo.
  function frasesDe({ tachado, texto }, clase) {
    if (!tachado) return [parrafo(clase, texto)];
    const raya = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    raya.setAttribute('class', 'raya');
    raya.setAttribute('viewBox', '0 0 100 10');
    raya.setAttribute('preserveAspectRatio', 'none');
    raya.setAttribute('aria-hidden', 'true');
    const trazo = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    trazo.setAttribute('d', 'M1 6Q30 3 55 5.5T99 4');
    trazo.setAttribute('vector-effect', 'non-scaling-stroke');
    raya.append(trazo);
    return [crear('p', { className: clase }, [crear('del', { className: 'tachado' }, [tachado, raya])]), parrafo(clase, texto)];
  }

  function pintarFicha() {
    const fichas = Juego.cuaderno.listarFichas(partida);
    fichaElegida = (fichaElegida + fichas.length) % fichas.length;
    const { nombre, boceto, quien, donde, nota, cambios } = fichas[fichaElegida];
    porId('numeroFicha').textContent = `Ficha ${fichaElegida + 1}`;
    porId('boceto').src = boceto;
    porId('boceto').alt = `Boceto de ${nombre}`;
    porId('detalleFicha').replaceChildren(
      crear('h3', { textContent: nombre }),
      parrafo('rotulo', 'Quién es'), ...frasesDe(quien, 'mano'),
      parrafo('rotulo', 'Dónde está ahora'), parrafo('mano', donde),
      parrafo('mano nota', nota), ...cambios.flatMap(cambio => frasesDe(cambio, 'mano nota')),
    );
  }

  // Las tres piezas del código; la que falta no dice cuál es.
  function pintarCodigo() {
    const piezas = Juego.cuaderno.listarPistas(partida).filter(pista => pista.codigo);
    porId('listaCodigo').replaceChildren(...[1, 2, 3].map(numero => {
      const pieza = piezas.find(pista => pista.codigo === numero);
      return crear('li', { className: pieza ? 'fila' : 'fila falta' }, [
        crear('span', { textContent: pieza?.nombre ?? 'Pista sin descubrir' }),
        crear('span', { className: 'etiqueta codigo', textContent: `Código ${numero}/3` }),
      ]);
    }));
  }

  function abrirPestana(nombre) {
    PESTANAS.forEach(otra => {
      porId(`paginas-${otra}`).hidden = otra !== nombre;
      porId(`pestana-${otra}`).setAttribute('aria-pressed', String(otra === nombre));
    });
    ({ pistas: () => { pintarPistas(); pintarInventario(); }, personajes: pintarFicha, codigo: pintarCodigo,
      notas: () => { porId('campoNotas').value = partida.notas; } })[nombre]();
  }

  // Con `idPista`, se abre ya con esa pista a la vista (y cuenta como mirada).
  function abrirCuaderno(partidaActual, idPista = null) {
    partida = partidaActual;
    pistaElegida = idPista;
    fichaElegida = 0;
    if (idPista && Juego.cuaderno.mirarPista(partida, idPista)) avisos.guardar();
    abrirPestana('pistas');
  }

  // Ficha del lugar elegido: estado, novedad y "Viajar aquí" solo si se puede.
  function pintarLugar(chincheta) {
    porId('nombreSitio').textContent = Juego.datos.lugares[chincheta.id].nombre;
    porId('estadoSitio').textContent = chincheta.cerrado ? 'Cerrado por ahora.' : chincheta.aqui ? 'Estás aquí.' : 'Visitado.';
    porId('novedadSitio').textContent = chincheta.nuevo ? 'Hay algo nuevo que descubrir.' : '';
    porId('botonViajar').disabled = !Juego.cuaderno.puedeViajar(partida, chincheta.id);
  }

  function pintarMapa(marcasNuevas) {
    const { fondo, chinchetas } = Juego.cuaderno.verMapa(partida, marcasNuevas);
    porId('pantallaMapa').style.backgroundImage = `url("${fondo}")`;
    porId('leyendaNuevo').hidden = !marcasNuevas;
    porId('chinchetas').replaceChildren(...chinchetas.map(chincheta => {
      const { id, x, y, cerrado, aqui, nuevo } = chincheta;
      const { nombre } = Juego.datos.lugares[id];
      const boton = crear('button', { type: 'button', className: 'chincheta' }, [
        crear('i'), ...(nuevo ? [crear('b')] : []),
        crear('span', { className: 'cartela' }, [nombre, ...(aqui ? [crear('small', { textContent: 'Estás aquí' })] : [])]),
      ]);
      boton.classList.toggle('cerrado', cerrado);
      boton.classList.toggle('aqui', aqui);
      boton.style.left = `${x}px`;
      boton.style.top = `${y}px`;
      boton.dataset.lugar = id;
      boton.setAttribute('aria-label',
        [nombre, cerrado && 'cerrado por ahora', aqui && 'estás aquí', nuevo && 'algo nuevo'].filter(Boolean).join(', '));
      boton.addEventListener('click', () => elegirLugar(chincheta));
      return boton;
    }));
    elegirLugar(chinchetas.find(chincheta => chincheta.aqui));
  }

  function elegirLugar(chincheta) {
    lugarElegido = chincheta.id;
    porId('chinchetas').querySelectorAll('.chincheta').forEach(boton => {
      boton.setAttribute('aria-pressed', String(boton.dataset.lugar === chincheta.id));
    });
    pintarLugar(chincheta);
  }

  function abrirMapa(partidaActual, marcasNuevas) {
    partida = partidaActual;
    pintarMapa(marcasNuevas);
  }

  function preparar(respuestas) {
    avisos = respuestas;
    PESTANAS.forEach(nombre => porId(`pestana-${nombre}`).addEventListener('click', () => abrirPestana(nombre)));
    porId('botonFichaAnterior').addEventListener('click', () => { fichaElegida -= 1; pintarFicha(); });
    porId('botonFichaSiguiente').addEventListener('click', () => { fichaElegida += 1; pintarFicha(); });
    // Las notas se guardan según se escriben: no hay botón que olvidar.
    porId('campoNotas').addEventListener('input', evento => {
      partida.notas = evento.target.value;
      avisos.guardar();
    });
    porId('botonViajar').addEventListener('click', () => avisos.viajar(lugarElegido));
  }

  Juego.libroMapa = { preparar, abrirCuaderno, abrirMapa };
}
