// Lo que se lee en el cuaderno y en el mapa. Las fichas están copiadas de GUION-DIALOGOS.md, "Cuaderno".
{
  globalThis.Juego ??= {};
  Juego.datos ??= {};

  // Pistas que se apuntan. `codigo` es la pieza x/3 y `prueba`, las que sirven en la acusación.
  const pistas = {
    'horas-fallos': { nombre: 'Horas de los fallos' },
    'mentira-alcalde': { nombre: 'La mentira del alcalde', prueba: true,
      texto: 'Rosario recuerda que a las 23:00 Aurelio le estaba comprando castañas en Plaza Nueva, y que la Carrera se apagó a las diez.',
      donde: 'Conseguida hablando con Rosario, en Plaza Nueva.' },
    'estrella': { nombre: 'Estrella del mapa de fallos', codigo: 1,
      donde: 'Conseguida en el mapa de los fallos, en el Taller de Aurelio.' },
    'ritmo': { nombre: 'Ritmo de la torre', codigo: 2, ritmo: true, texto: '23:15',
      donde: 'Conseguida en el telescopio, en el Mirador de San Nicolás.' },
    'vapor-nocturno': { nombre: 'Vapor nocturno',
      texto: 'De noche sale vapor de una torre de la Alhambra donde no trabaja nadie',
      donde: 'Conseguida en el telescopio, en el Mirador de San Nicolás.' },
    'relieve-vela': { nombre: 'Relieve de la Vela',
      texto: 'Un león, una mano abierta y un dedo solo, tallados juntos' },
    // `dibujo` es la clase CSS de la imagen que acompaña a la pista.
    'dibujo-mosaico': { nombre: 'Dibujo del mosaico', dibujo: 'dibujo-mosaico',
      donde: 'Conseguida hablando con Mr. Whitfield, en el Mirador de San Nicolás.' },
    'inscripcion': { nombre: 'Inscripción', codigo: 3,
      texto: '"Cuando la mano abra el agua, el Corazón despertará."',
      donde: 'Conseguida hablando con Doña Remedios, en la Puerta de la Justicia.' },
    'orden-presion-maxima': { nombre: 'Orden de presión máxima', prueba: true,
      texto: 'La orden de subir las calderas a toda presión, firmada por Don Leandro.',
      donde: 'Conseguida en el cajón secreto del reloj, en el Taller de Aurelio.' },
    'testimonio-joaquin': { nombre: 'Testimonio de Joaquín', prueba: true },
  };

  // Horas que va sumando cada fuente a "Horas de los fallos"; `corrige` sustituye a la hora anterior.
  const horas = {
    'horas-matias': { donde: 'Conseguida hablando con Matías, en Plaza Nueva.',
      lugares: { 'Plaza Nueva': '23:20', 'Puerta Elvira': '23:45' } },
    'horas-periodico': { donde: 'Conseguida en el periódico que envuelve las castañas de Rosario.',
      lugares: { 'Catedral': '22:30', 'Paseo de los Tristes': '22:45', 'Carrera del Darro': '23:00 (según el periódico)' } },
    'horas-quique': { donde: 'Conseguida hablando con Quique, en el Taller de Aurelio.',
      lugares: { 'Plaza Larga': '23:00', 'Sacromonte': '23:30' } },
    'horas-whitfield': { donde: 'Conseguida hablando con Mr. Whitfield, en el Mirador de San Nicolás.',
      lugares: { 'Mirador de San Nicolás': '22:15' } },
    'horas-carrera-corregida': { donde: 'Conseguida hablando con Rosario, en Plaza Nueva.',
      lugares: { 'Carrera del Darro': '22:00' } },
  };

  const objetos = {
    'cartel-se-busca': { nombre: 'Cartel de «Se busca»', imagen: 'assets/objetos/cartel-se-busca.webp' },
    'llave-inglesa': { nombre: 'Llave inglesa de Aurelio', imagen: 'assets/objetos/llave-inglesa.webp' },
    'diario-aurelio': { nombre: 'Diario de Aurelio', imagen: 'assets/objetos/diario-aurelio.webp' },
    'periodico': { nombre: 'Periódico (cucurucho)', imagen: 'assets/objetos/cucurucho.webp' },
    'lente': { nombre: 'Lente de Aurelio', imagen: 'assets/objetos/lente.webp', texto: 'Con ella veía las marcas que nadie más ve.' },
  };

  // `donde` va por acto. Los cambios con `tachado` rayan esa frase; sin él, solo añaden una línea.
  const siempre = lugar => ({ 1: lugar, 2: lugar, 3: lugar });
  const fichas = {
    candela: {
      nombre: 'Candela',
      quien: { antes: 'Aprendiza', despues: 'Ingeniera. Bueno, casi.', si: { con: { conversaciones: ['acusacion-ganada'] } } },
      nota: '«Manos de grasa, cabeza dura y la caja de herramientas del maestro. Dibujarse a una misma es más difícil que arreglar una caldera.»',
      cambios: [],
    },
    aurelio: {
      nombre: 'Aurelio',
      donde: { 1: 'Paradero desconocido', 2: 'Paradero desconocido', 3: 'Sala del Corazón' },
      quien: 'Mi maestro. Ingeniero jefe de Granada.',
      nota: '«Treinta años manteniendo encendida la ciudad y ahora resulta que es un criminal. Distraído, cabezota y el mejor ingeniero de España, aunque nadie se lo diga.»',
      cambios: [
        { tachado: 'Dicen que ha apagado la ciudad.', nuevo: 'La ha apagado, sí. Para salvarla.', si: { con: { conversaciones: ['revelacion'] } } },
        { nuevo: '«Me pidió perdón por dejarme sola. Le perdono. Los churros me los paga Matías.»', si: { con: { conversaciones: ['revelacion-terminada'] } } },
      ],
    },
    matias: {
      nombre: 'Matías',
      donde: siempre('Plaza Nueva'),
      quien: 'Sereno de Plaza Nueva.',
      nota: '«Gruñe más que la puerta de su garita, pero lleva media vida cuidando la ciudad de noche. Amigo del maestro. Me llama "zagala" y yo le dejo.»',
      cambios: [
        { tachado: 'Cumple las normas a rajatabla.', nuevo: 'Cumple las normas… casi siempre.', si: { con: { conversaciones: ['matias-cartel-arrancado'] } } },
        { nuevo: '«Me debe unos churros.»', si: { con: { puzles: [1] } } },
      ],
    },
    rosario: {
      nombre: 'Rosario',
      donde: siempre('Plaza Nueva'),
      quien: 'Castañera de Plaza Nueva.',
      nota: '«Si algo pasa en Granada, ella lo sabe antes que el periódico. Y lo cuenta mejor. Me llama "mi alma" y siempre me guarda las castañas más gordas.»',
      cambios: [
        { tachado: 'Mezcla verdades con rumores.', nuevo: 'Cuando importa, dice la verdad. Y con hora exacta.', si: { con: { pistas: ['mentira-alcalde'] } } },
      ],
    },
    leandro: {
      nombre: 'Don Leandro',
      donde: { 1: 'Plaza Nueva', 2: 'Paradero desconocido', 3: 'Sala del Corazón' },
      quien: { antes: 'El alcalde.', despues: 'Ex alcalde. Vecino nuevo del barrio.', si: { con: { conversaciones: ['acusacion-ganada'] } } },
      nota: '«Sonríe con todos los dientes y habla de progreso como si lo pagara él. Lo de "sacrificios" siempre lo dice mirando a otros.»',
      cambios: [
        { tachado: 'Lo sabe todo por el periódico.', nuevo: 'El periódico dice lo que él paga.', si: { con: { pistas: ['mentira-alcalde'] } } },
      ],
    },
    quique: {
      nombre: 'Quique',
      donde: siempre('Taller de Aurelio'),
      quien: 'El recadero del taller.',
      nota: '«Once años y más negocios que un banquero. Me llama "señorita" para hacerme rabiar. Lleva siempre el pajarito de hojalata que le hizo el maestro.»',
      cambios: [
        { nuevo: '«Su padre ha sido el más valiente de toda la Sala. Tengo que contárselo.»', si: { con: { conversaciones: ['acusacion-ganada'], pistas: ['testimonio-joaquin'] } } },
      ],
    },
    whitfield: {
      nombre: 'Mr. Whitfield',
      donde: siempre('Mirador de San Nicolás'),
      quien: 'Viajero inglés, dibujante de la Alhambra.',
      nota: '«Lleva diez años viniendo a dibujar la Alhambra y todavía cree que en Granada todo es una postal. Muy educado, muy "splendid". Su telescopio vale más que mi taller entero.»',
      cambios: [
        { tachado: 'Solo ve postales.', nuevo: 'Ve postales… pero dibuja de maravilla.', si: { con: { pistas: ['dibujo-mosaico'] } } },
      ],
    },
    remedios: {
      nombre: 'Doña Remedios',
      donde: siempre('Puerta de la Justicia'),
      quien: 'Guardesa de la Alhambra.',
      nota: '«Hija y nieta de guardeses. Severa como una muralla y con una malafollá que corta. Quiere a esas piedras más que a nadie, y odia las chimeneas del alcalde tanto como yo.»',
      cambios: [
        { tachado: 'No deja pasar a nadie.', nuevo: 'No deja pasar a nadie… sin buenas razones.', si: { con: { puzles: [5] } } },
      ],
    },
    joaquin: {
      nombre: 'Joaquín',
      donde: siempre('Túneles y acequias'),
      quien: 'Fogonero de las calderas del Sacromonte. El padre de Quique.',
      nota: '«Habla poco y seco, y tiene ojeras de no haber visto un domingo en mucho tiempo. Los que alimentan las calderas nunca salen en las fotos de la Exposición.»',
      cambios: [
        { tachado: 'Tiene miedo de hablar.', nuevo: 'Ha hablado. Y lo repetirá delante de quien haga falta.', si: { con: { pistas: ['testimonio-joaquin'] } } },
      ],
    },
  };

  // Chinchetas del mapa, en px del lienzo. La Alhambra sale cerrada en el Acto I; el subsuelo, tras el puzle 7.
  const chinchetas = {
    'plaza-nueva': { x: 227, y: 553 },
    'carrera-darro': { x: 467, y: 347 },
    'taller-aurelio': { x: 507, y: 213 },
    'mirador-san-nicolas': { x: 793, y: 127 },
    'puerta-justicia': { x: 773, y: 553 },
    'patio-leones': { x: 880, y: 460, alhambra: true },
    'torre-vela': { x: 597, y: 427, alhambra: true },
    'tuneles': { x: 773, y: 640, subsuelo: true },
    'sala-corazon': { x: 927, y: 580, subsuelo: true },
  };

  Juego.datos.cuaderno = { pistas, horas, objetos, fichas };
  Juego.datos.chinchetas = chinchetas;

  if (typeof module !== 'undefined') module.exports = { pistas, horas, objetos, fichas, chinchetas };
}
