// DOM de mentira con lo justo para cargar los scripts de index.html, pulsar botones y ver qué pantalla queda a la vista.
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');

// Lo que no se mira en las pruebas (lienzo del bloc, estilos) no hace nada.
const nada = () => new Proxy(function () {}, {
  get: (_, clave) => (clave === Symbol.toPrimitive ? () => 0 : nada()),
  apply: () => nada(),
  set: () => true,
});

function crearDocumento() {
  const porId = new Map();
  const oyentesDocumento = {};

  // Solo entiende selectores [data-clave="valor"] y .clase, que son los que importan aquí.
  function cumpleSelector(selector) {
    const [, clave, valor] = selector.match(/^\[data-([a-z]+)="([^"]+)"\]$/) ?? [];
    if (clave) return nodo => nodo.dataset?.[clave] === valor;
    const [, clase] = selector.match(/^\.([a-z-]+)$/) ?? [];
    return nodo => Boolean(clase) && Boolean(nodo.className?.split(' ').includes(clase));
  }

  function buscarTodos(nodo, cumple) {
    return nodo.children.filter(hijo => typeof hijo === 'object')
      .flatMap(hijo => [...(cumple(hijo) ? [hijo] : []), ...buscarTodos(hijo, cumple)]);
  }

  function elemento(etiqueta = 'div') {
    const oyentes = {};
    const nodo = {
      etiqueta, children: [], dataset: {}, hidden: false, textContent: '', value: '',
      style: { setProperty() {} },
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      elements: new Proxy({}, { get: () => elemento('input') }),
      addEventListener: (tipo, oyente) => { (oyentes[tipo] ??= []).push(oyente); },
      lanzar(tipo) {
        (oyentes[tipo] ?? []).forEach(oyente => oyente({ currentTarget: nodo, target: nodo, preventDefault() {} }));
      },
      click: () => nodo.lanzar('click'),
      focus: () => { documento.activeElement = nodo; },
      append: (...hijos) => { nodo.children.push(...hijos); },
      replaceChildren: (...hijos) => { nodo.children = hijos; },
      setAttribute() {}, getAttribute: () => null, removeAttribute() {}, remove() {},
      querySelector: selector => buscarTodos(nodo, cumpleSelector(selector))[0] ?? null,
      querySelectorAll: selector => buscarTodos(nodo, cumpleSelector(selector)),
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
      getContext: () => nada(),
      currentTime: 0, play: () => Promise.resolve(), pause() {}, load() {},
    };
    return nodo;
  }

  const documento = {
    activeElement: null,
    documentElement: elemento(),
    createElement: elemento,
    createElementNS: (_, etiqueta) => elemento(etiqueta),
    // Cada id nace como está en index.html: oculto o no.
    getElementById(id) {
      if (!porId.has(id)) {
        const marca = html.match(new RegExp(`<[^>]*\\bid="${id}"[^>]*>`));
        assert.ok(marca, `index.html no tiene #${id}`);
        porId.set(id, Object.assign(elemento(), { id, hidden: /\shidden[\s>=]/.test(marca[0]) }));
      }
      return porId.get(id);
    },
    addEventListener: (tipo, oyente) => { (oyentesDocumento[tipo] ??= []).push(oyente); },
    teclear: key => (oyentesDocumento.keydown ?? []).forEach(oyente => oyente({ key, preventDefault() {} })),
  };
  return documento;
}

// Carga el juego entero. Los temporizadores no corren solos: `pasarTiempo` dispara los que haya pendientes.
function arrancar({ busqueda = '', almacen } = {}) {
  const document = crearDocumento();
  const temporizadores = new Map();
  let ultimo = 0;
  const contexto = vm.createContext({
    document, URLSearchParams, structuredClone, console,
    setTimeout: tarea => { temporizadores.set(++ultimo, tarea); return ultimo; },
    clearTimeout: id => { temporizadores.delete(id); },
    location: { search: busqueda },
    window: { localStorage: almacen, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) },
    addEventListener() {},
  });
  for (const [, ruta] of html.matchAll(/<script src="([^"]+)"/g)) {
    vm.runInContext(fs.readFileSync(path.join(raiz, ruta), 'utf8'), contexto, { filename: ruta });
  }
  const pasarTiempo = () => {
    const pendientes = [...temporizadores.values()];
    temporizadores.clear();
    pendientes.forEach(tarea => tarea());
  };
  return { document, porId: id => document.getElementById(id), Juego: contexto.Juego, pasarTiempo };
}

module.exports = { arrancar };
