// Guardado y carga. El almacén (localStorage o memoria) se recibe de fuera. Sin DOM.
{
  globalThis.Juego ??= {};
  if (typeof require === 'function') require('./estado.js');

  const CLAVE_PARTIDA = 'candela.partida';
  const CLAVE_OPCIONES = 'candela.opciones';

  function crearAlmacenMemoria() {
    const datos = new Map();
    return {
      getItem: clave => datos.get(clave) ?? null,
      setItem: (clave, texto) => { datos.set(clave, String(texto)); },
      removeItem: clave => { datos.delete(clave); },
    };
  }

  // El almacén puede faltar o lanzar error (bloqueado, lleno, modo privado): el juego no debe caerse.
  function crearGuardado(almacen) {
    // Lo que no se ha podido escribir queda aquí mientras dure la pestaña y manda sobre lo guardado antes.
    const pendientes = new Map();

    function leer(clave) {
      try {
        return JSON.parse(pendientes.get(clave) ?? almacen.getItem(clave));
      } catch {
        return null;
      }
    }

    function escribir(clave, datos) {
      const texto = JSON.stringify(datos);
      try {
        almacen.setItem(clave, texto);
        pendientes.delete(clave);
        return true;
      } catch {
        pendientes.set(clave, texto);
        return false;
      }
    }

    return {
      sinGuardar: () => pendientes.size > 0,
      cargarPartida: () => Juego.estado.restaurarPartida(leer(CLAVE_PARTIDA)),
      guardarPartida: partida => escribir(CLAVE_PARTIDA, partida),
      cargarOpciones: () => Juego.estado.completarOpciones(leer(CLAVE_OPCIONES)),
      guardarOpciones: opciones => escribir(CLAVE_OPCIONES, opciones),
    };
  }

  // Con un nombre de ?prueba= conocido, toda la sesión va en memoria y el almacén real ni se toca.
  function prepararSesion(nombrePrueba, estadosPrueba, almacenReal) {
    if (!Object.hasOwn(estadosPrueba, nombrePrueba ?? '')) {
      return { guardado: crearGuardado(almacenReal), partidaPrueba: null };
    }
    const guardado = crearGuardado(crearAlmacenMemoria());
    const partidaPrueba = structuredClone(estadosPrueba[nombrePrueba]);
    guardado.guardarPartida(partidaPrueba);
    return { guardado, partidaPrueba };
  }

  Juego.guardado = { CLAVE_PARTIDA, CLAVE_OPCIONES, crearAlmacenMemoria, crearGuardado, prepararSesion };

  if (typeof module !== 'undefined') module.exports = Juego.guardado;
}
