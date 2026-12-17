// Las nueve pantallas de juego: nombre que se muestra y fondo (ruta desde index.html).
{
  globalThis.Juego ??= {};
  Juego.datos ??= {};

  Juego.datos.lugares = {
    'plaza-nueva': { nombre: 'Plaza Nueva', fondo: 'assets/fondos/plaza-nueva.webp' },
    'carrera-darro': { nombre: 'Carrera del Darro', fondo: 'assets/fondos/carrera-darro.webp' },
    'taller-aurelio': { nombre: 'Taller de Aurelio', fondo: 'assets/fondos/taller.webp' },
    'mirador-san-nicolas': { nombre: 'Mirador de San Nicolás', fondo: 'assets/fondos/mirador.webp' },
    'puerta-justicia': { nombre: 'Puerta de la Justicia', fondo: 'assets/fondos/puerta-justicia.webp' },
    'patio-leones': { nombre: 'Patio de los Leones', fondo: 'assets/fondos/patio-leones.webp' },
    'torre-vela': { nombre: 'Torre de la Vela', fondo: 'assets/fondos/torre-vela.webp' },
    'tuneles': { nombre: 'Túneles y acequias', fondo: 'assets/fondos/tuneles.webp' },
    'sala-corazon': { nombre: 'Sala del Corazón', fondo: 'assets/fondos/sala-corazon.webp' },
  };

  if (typeof module !== 'undefined') module.exports = Juego.datos.lugares;
}
