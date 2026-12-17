// Textos de cada puzle (la plantilla es común) y comentarios de Candela dentro de él.
{
  globalThis.Juego ??= {};
  Juego.datos ??= {};

  const puzles = {
    1: {
      titulo: 'La farola',
      enunciado: 'La farola solo se enciende si su engranaje gira al contrario que el motor. Lleva la fuerza de uno a otro con las piezas de la bandeja.',
      pistas: [
        'Mira hacia dónde gira cada engranaje comparado con el anterior.',
        'Con tres engranajes en fila, la farola gira hacia el lado equivocado.',
        'Usa el camino de arriba: la pieza grande y una pequeña.',
      ],
      comentarios: {
        rota: '(Esta está rota: le faltan dientes. No gira ni empujándola.)',
        'no-cabe': '(Ahí no cabe. Cada hueco pide su tamaño.)',
        incompleto: '(La fuerza no llega hasta la farola. Falta algún engranaje.)',
        chispazo: '(¡Chispazo! La farola gira igual que el motor. Así no se enciende ni en San Juan.)',
      },
    },
    2: {
      titulo: 'El mapa de los fallos',
      enunciado: 'Ocho sitios de Granada fallaron la misma noche. Únelos en orden de hora, del primero al último.',
      // En orden horario alrededor de la Alhambra: así se colocan en el plano.
      lugares: ['Plaza Nueva', 'Carrera del Darro', 'Paseo de los Tristes', 'Sacromonte', 'Mirador de San Nicolás',
        'Plaza Larga', 'Puerta Elvira', 'Catedral'],
      pistas: [
        'Las horas del periódico, ¿de quién vienen?',
        'Alguien que estaba en Plaza Nueva esa noche puede saber más de la Carrera del Darro.',
        'La Carrera falló a las 22:00. Une desde ahí, en orden de hora.',
      ],
      comentarios: {
        incompleto: '(Aún me quedan puntos por unir.)',
        'sin-forma': '(Esto no tiene forma de nada… ¿Alguna hora estará mal?)',
      },
      // Lo que piensa Candela al volver a la escena.
      alResolver: { expresion: 'pensativa', texto: '(Todo empezó en la Carrera del Darro.)' },
    },
    3: {
      titulo: 'El cajón secreto',
      enunciado: 'El diario dice: «Lo guardé a la hora en que todo empezó». Pon las agujas y tira de la cadena.',
      pistas: [
        '¿Qué dice el diario de Aurelio sobre la hora?',
        'Todo empezó con el primer fallo.',
        'Las diez en punto.',
      ],
      comentarios: {
        cerrado: '(Nada se mueve. Esa no es la hora.)',
      },
      alResolver: { expresion: 'sorprendida',
        texto: '(¡Un doble fondo! «Presión máxima hasta la inauguración, cueste lo que cueste.» Y lleva la firma de Don Leandro.)' },
    },
    4: {
      titulo: 'El telescopio',
      enunciado: 'La torre del espejo parpadea cada noche. Apunta el telescopio, enfócalo y elige la hora para verla parpadear.',
      pistas: [
        'Whitfield dijo que la luz aparece siempre a la misma hora.',
        'Era por la noche, un cuarto pasada una hora.',
        'Las once y cuarto, en la torre con vapor.',
      ],
      // Grupos de destellos: 3 es largo y 1 es corto.
      destellos: [[3, 3, 1, 1], [1, 1, 1], [3, 1, 1], [3, 3], [1], [3, 1]],
      lecturas: {
        vista: 'Vista de la Alhambra por el telescopio',
        destellos: 'La torre del espejo parpadea: largo largo corto corto, corto corto corto, largo corto corto, largo largo, corto, largo corto.',
      },
      comentarios: {
        'a-oscuras': '(La torre está a oscuras. Quizá no es el momento.)',
        destellos: '(¡Ya empieza! Largos y cortos… no puedo perderme ni uno.)',
      },
      alResolver: 'MI-telescopio-ok',
    },
    6: {
      titulo: 'El mosaico nazarí',
      enunciado: 'Arrastra las baldosas a los huecos y haz clic para girarlas.',
      pistas: [
        'La línea dorada nunca se corta.',
        'Whitfield dibujó este muro hace años.',
        'Las baldosas mal giradas quedan marcadas.',
      ],
      // La pista del cuaderno que se puede abrir desde el puzle.
      dibujo: 'dibujo-mosaico',
      comentarios: {
        incompleto: '(Aún me quedan huecos por llenar.)',
        cortada: '(Así no encaja. Alguna baldosa no está en su sitio o está mal girada.)',
      },
      // Comentarios de la escena: el que acompaña al puzle y el de después.
      alAbrir: 'PJ-mosaico',
      alResolver: 'PJ-mosaico-ok',
    },
    7: {
      titulo: 'Los leones',
      enunciado: 'Cada león es una hora. Despiértalos en el orden que marca la torre.',
      pistas: [
        'Remedios habló de manos y dedos.',
        'Un destello largo es una mano entera.',
        'El primer león es el de las XII.',
      ],
      comentarios: {},
      // Al resolverlo, antes de volver al Patio se ve la escena del final del acto.
      escenaFinal: 'escenaLeones',
    },
    8: {
      titulo: 'Las válvulas',
      enunciado: 'Deja los cuatro manómetros en la zona verde.',
      pistas: [
        'Después de alta, la presión vuelve a baja.',
        'Una de las placas miente.',
        'Gira la A una vez, la B dos, la C una y la D dos.',
      ],
      comentarios: {},
    },
    9: {
      titulo: 'El código del Corazón',
      enunciado: 'Gira los tres anillos y tira de la palanca.',
      pistas: [
        'Cada anillo se corresponde con una pieza del código del cuaderno.',
        '¿Dónde empezó todo? ¿A qué hora llama el Corazón?',
        'Carrera del Darro, XI y la mano.',
      ],
      // De fuera adentro. `piezas` van en el sentido del reloj; `inicio` es la que empieza arriba.
      anillos: [
        { id: 'exterior', nombre: 'Anillo exterior', inicio: 0, solucion: 'carrera-darro', piezas: [
          { id: 'plaza-nueva', nombre: 'Plaza Nueva' },
          { id: 'carrera-darro', nombre: 'Carrera del Darro' },
          { id: 'paseo-tristes', nombre: 'Paseo de los Tristes' },
          { id: 'sacromonte', nombre: 'Sacromonte' },
          { id: 'mirador-san-nicolas', nombre: 'Mirador de San Nicolás' },
          { id: 'plaza-larga', nombre: 'Plaza Larga' },
          { id: 'puerta-elvira', nombre: 'Puerta Elvira' },
          { id: 'catedral', nombre: 'Catedral' },
        ] },
        { id: 'central', nombre: 'Anillo central', inicio: 6, solucion: 'XI',
          piezas: ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
            .map(numero => ({ id: numero, nombre: numero })) },
        { id: 'interior', nombre: 'Anillo interior', inicio: 0, solucion: 'mano',
          piezas: ['estrella', 'lazo', 'granada', 'hoja', 'agua', 'mano', 'llave', 'sol']
            .map(simbolo => ({ id: simbolo, nombre: simbolo })) },
      ],
      // El primer anillo mal, de fuera adentro, decide qué dice Aurelio.
      comentarios: {
        exterior: '«Piensa dónde empezó todo.»',
        central: '«Siempre llama a la misma hora…»',
        interior: '«¿Qué decía la inscripción? ¿Qué abre el agua?»',
      },
      alResolver: { quien: 'aurelio', expresion: 'Orgulloso', texto: 'Escucha, Candela… ¿lo oyes? Ya no grita. Late.' },
    },
  };

  Juego.datos.puzles = puzles;

  if (typeof module !== 'undefined') module.exports = puzles;
}
