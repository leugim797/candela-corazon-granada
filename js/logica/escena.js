// Qué se ve en la pantalla actual según la partida, y lo que cambia al viajar o recoger. Sin DOM.
{
  globalThis.Juego ??= {};
  if (typeof require === 'function') {
    require('../datos/lugares.js');
    require('../datos/escenas.js');
  }

  // Cada clave de `con` y `sin` se mira en este campo de la partida.
  const CAMPOS = {
    objetos: 'inventario',
    puzles: 'puzlesResueltos',
    pistas: 'pistas',
    conversaciones: 'conversacionesVistas',
    engranajes: 'engranajesRecogidos',
  };

  function cumple(condicion, partida) {
    if (!condicion) return true;
    const { actos, con = {}, sin = {}, alguna } = condicion;
    const tiene = (clave, valor) => partida[CAMPOS[clave]].includes(valor);
    return (!actos || actos.includes(partida.acto))
      && (!alguna || alguna.some(opcion => cumple(opcion, partida)))
      && Object.entries(con).every(([clave, valores]) => valores.every(valor => tiene(clave, valor)))
      && Object.entries(sin).every(([clave, valores]) => !valores.some(valor => tiene(clave, valor)));
  }

  // Solo lo que está ahora: fondo, salidas, figuras, gentío y zonas.
  function verEscena(partida) {
    const escena = Juego.datos.escenas[partida.pantalla];
    const presentes = lista => (lista ?? []).filter(elemento => cumple(elemento.si, partida));
    return {
      fondo: presentes(escena.fondos)[0]?.imagen ?? Juego.datos.lugares[partida.pantalla].fondo,
      salidas: presentes(escena.salidas),
      figuras: presentes(escena.figuras),
      gentio: presentes(escena.gentio && [escena.gentio])[0] ?? null,
      zonas: presentes(escena.zonas),
    };
  }

  function viajar(partida, destino) {
    partida.pantalla = destino;
    // Bajar a los túneles con los leones resueltos empieza el Acto III.
    if (destino === 'tuneles' && partida.acto === 2 && partida.puzlesResueltos.includes(7)) partida.acto = 3;
    if (!partida.lugaresVisitados.includes(destino)) partida.lugaresVisitados.push(destino);
  }

  // Apunta el objeto, engranaje, pista o cosa vista de la zona. Devuelve si ha cambiado algo (nunca dos veces).
  function recoger(partida, { recoge }) {
    if (!recoge) return false;
    const { objeto, engranaje, pista, visto } = recoge;
    // Lo visto se guarda con las conversaciones oídas, que es lo que abren las opciones de diálogo.
    for (const [lista, clave] of [['inventario', objeto], ['pistas', pista], ['conversacionesVistas', visto]]) {
      if (clave && !partida[lista].includes(clave)) {
        partida[lista].push(clave);
        return true;
      }
    }
    if (engranaje && !partida.engranajesRecogidos.includes(engranaje)) {
      partida.engranajesRecogidos.push(engranaje);
      partida.engranajes += 1;
      return true;
    }
    return false;
  }

  // La primera pulsación da el primer texto; a partir de ahí, el último.
  function comentarioDe(id, vecesPulsado) {
    const textos = Juego.datos.comentarios[id];
    return textos[Math.min(vecesPulsado, textos.length - 1)];
  }

  Juego.escena = { cumple, verEscena, viajar, recoger, comentarioDe };

  if (typeof module !== 'undefined') module.exports = Juego.escena;
}
