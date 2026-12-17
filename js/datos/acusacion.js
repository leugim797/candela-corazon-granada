// La acusación contra Don Leandro, copiada de GUION-DIALOGOS.md.
{
  globalThis.Juego ??= {};
  Juego.datos ??= {};

  const linea = quien => (expresion, texto) => ({ quien, expresion, texto });
  const candela = linea('candela');
  const leandro = linea('leandro');
  const joaquin = linea('joaquin');
  const aurelio = linea('aurelio');

  Juego.datos.acusacion = {
    credibilidad: 3,
    // Orden de la lista: las tres pruebas mezcladas con los señuelos, para que no se delaten por el sitio.
    lista: ['cartel-se-busca', 'mentira-alcalde', 'llave-inglesa', 'diario-aurelio', 'estrella', 'dibujo-mosaico',
      'orden-presion-maxima', 'testimonio-joaquin', 'periodico', 'horas-fallos', 'lente', 'ritmo', 'vapor-nocturno',
      'relieve-vela', 'inscripcion'],
    entrada: [
      leandro('Orgulloso', 'Vaya, vaya. El ingeniero fugado y su aprendiza, en mi caldera. Guardias, deténganlos.'),
      candela('Decidida', 'Antes de llevarse a nadie, escuchen. El que ha puesto en peligro a toda Granada es él.'),
      leandro('Desdeñoso', '¿Yo? Adelante, muchacha. Diviérteme.'),
    ],
    // Cada momento: lo que afirma Leandro, la prueba que lo desmonta y cómo responde.
    momentos: [
      {
        expresion: 'Orgulloso',
        afirma: '«Aurelio apagó la primera farola a las once en punto, a la vista de todos. Lo dice el periódico.»',
        prueba: 'mentira-alcalde',
        acierto: [
          candela('Decidida', 'La Carrera se apagó a las diez, y a las once Aurelio estaba en Plaza Nueva comprando castañas. Su periódico cambió la hora para tener un culpable a la vista de todos.'),
          leandro('Nervioso', 'Un… un error de imprenta, sin duda.'),
        ],
        fallo: leandro('Desdeñoso', '¿Y eso qué demuestra? Nada. Igual que tú.'),
      },
      {
        expresion: 'Desdeñoso',
        afirma: '«Errores tiene cualquiera. Pero la caldera jamás se ha forzado. Ese viejo está loco.»',
        prueba: 'orden-presion-maxima',
        acierto: [
          candela('Decidida', '"Presión máxima hasta la inauguración, cueste lo que cueste." Con su firma, Don Leandro.'),
          leandro('Nervioso', '¡Eso… eso es una falsificación!'),
        ],
        fallo: leandro('Orgulloso', '¿Ves? No tienes nada. Mi caldera funciona como un reloj suizo.'),
      },
      {
        expresion: 'Furioso',
        afirma: '«¡Basta! Yo jamás he bajado aquí. ¿Quién va a creer a una aprendiza antes que a su alcalde?»',
        prueba: 'testimonio-joaquin',
        acierto: [
          candela('Decidida', 'A mí quizá no. A los que palean su carbón, sí. Joaquín, cuéntaselo.'),
          joaquin('Decidido', 'Yo lo vi. Cada noche bajaba con su linterna de plata y nos mandaba subir la presión. "Cueste lo que cueste." Y lo digo delante de quien haga falta.'),
          leandro('Furioso', '¡Desagradecidos! ¡Todo lo que tenéis me lo debéis a mí!'),
          candela('Burlona', 'Al revés, Don Leandro. Todo lo que tiene usted se lo debe a ellos.'),
        ],
        fallo: leandro('Desdeñoso', 'Lo que yo decía: la palabra de una aprendiza no vale nada.'),
      },
    ],
    // Tras la victoria, Aurelio ya plantea el puzle 9.
    victoria: [
      leandro('Furioso', '¡Soltadme! ¡Esto es un ultraje! ¡Soy el alcalde!'),
      candela('Burlona', 'Era el alcalde. Ahora es un vecino más. Bienvenido al barrio.'),
      joaquin('Aliviado', 'Hacía dos meses que no respiraba así.'),
      aurelio('Serio', 'Ya no basta con bajar la presión. Hay que despertarlo del todo, con su propio idioma. Tú has reunido las tres piezas, Candela. Te toca.'),
    ],
    derrota: [
      leandro('Orgulloso', 'Se acabó la función. Llévense al viejo. Y subid la presión: mañana Granada brillará, quiera o no.'),
      candela('Preocupada', 'No… ¡No lo hagan, la caldera va a…!'),
    ],
    // Aurelio se despide de ella justo antes del final malo.
    consuelo: [
      aurelio('Preocupado', 'Candela… no ha sido culpa tuya. Recuerda lo que has visto aquí abajo. Alguien tiene que recordarlo.'),
    ],
  };

  if (typeof module !== 'undefined') module.exports = Juego.datos.acusacion;
}
