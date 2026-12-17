// Conversaciones de Plaza Nueva, copiadas de GUION-DIALOGOS.md (una prueba compara cada línea con el guion).
// `si` es la misma condición que en las escenas, con `alguna` para "una u otra".
{
  globalThis.Juego ??= {};
  Juego.datos ??= {};

  // Una línea del guion; `extra` admite `si` (condición) y `da` (lo que se apunta al decirla).
  const linea = quien => (expresion, texto, extra = {}) => ({ quien, expresion, texto, ...extra });
  const candela = linea('candela');
  const matias = linea('matias');
  const rosario = linea('rosario');
  const leandro = linea('leandro');

  const ACTO_1 = { actos: [1] };
  const ACTO_2 = { actos: [2] };
  const oido = (...conversaciones) => ({ con: { conversaciones } });

  // Lo que se puede enseñar: nombre en el menú y en qué lista de la partida se guarda.
  const ensenables = {
    'cartel-se-busca': { nombre: 'Cartel de «Se busca»', lista: 'inventario' },
    'llave-inglesa': { nombre: 'Llave inglesa de Aurelio', lista: 'inventario' },
    'diario-aurelio': { nombre: 'Diario de Aurelio', lista: 'inventario' },
    'periodico': { nombre: 'Periódico (cucurucho)', lista: 'inventario' },
    'lente': { nombre: 'Lente de Aurelio', lista: 'inventario' },
    'horas-fallos': { nombre: 'Horas de los fallos', lista: 'pistas' },
    'mentira-alcalde': { nombre: 'La mentira del alcalde', lista: 'pistas' },
    'estrella': { nombre: 'Estrella del mapa de fallos', lista: 'pistas' },
    'ritmo': { nombre: 'Ritmo de la torre', lista: 'pistas' },
    'vapor-nocturno': { nombre: 'Vapor nocturno', lista: 'pistas' },
    'relieve-vela': { nombre: 'Relieve de la Vela', lista: 'pistas' },
    'dibujo-mosaico': { nombre: 'Dibujo del mosaico', lista: 'pistas' },
    'orden-presion-maxima': { nombre: 'Orden de presión máxima', lista: 'pistas' },
  };

  // Teclado de cada personaje: frecuencia del golpe (Hz) y ritmo (cuanto mayor, más lento).
  const tecleos = {
    candela: { tono: 1800, ritmo: 1 },
    matias: { tono: 800, ritmo: 1.4 },
    rosario: { tono: 2800, ritmo: 0.7 },
    leandro: { tono: 600, ritmo: 1.6 },
    quique: { tono: 2300, ritmo: 0.8 },
    whitfield: { tono: 1100, ritmo: 1.3 },
    remedios: { tono: 700, ritmo: 1.5 },
    joaquin: { tono: 500, ritmo: 1.5 },
    aurelio: { tono: 950, ritmo: 1.4 },
  };

  // Rosario 2 se abre con la opción de la lupa o enseñando el periódico o las horas.
  const mentiraDelAlcalde = [
    rosario('Indignada', '¿A las once? ¡A las once tu maestro estaba aquí, delante de mí, pagándome las castañas con una perra gorda!'),
    rosario('Neutral', 'Y la Carrera se apagó mucho antes. Desde aquí se ve entera: se fue a oscuras justo cuando la campana de la Vela tocó las diez. Me acuerdo porque se me quemó una tanda.'),
    candela('Sorprendida', 'Entonces el periódico miente… y alguien quiere que mienta.'),
    rosario('Cotilla', 'Mi alma, ese periódico lo paga el alcalde. Ahí la verdad entra lo justo para envolver castañas.',
      { da: { pistas: ['horas-fallos', 'horas-carrera-corregida', 'mentira-alcalde'] } }),
  ];
  // En el Acto III ya no hace falta el periódico: la prueba tiene que poder conseguirse siempre.
  const conPeriodicoOActo3 = [{ con: { objetos: ['periodico'] } }, { actos: [3] }];
  const trasElPeriodico = {
    si: { alguna: conPeriodicoOActo3, sin: { conversaciones: ['rosario-mentira'] } },
    id: 'rosario-mentira',
    lineas: mentiraDelAlcalde,
  };

  // La lente se entrega al enseñar el cartel o, desde el Acto II, al pedírsela: sin ella no hay cajón.
  const entregaDeLente = [
    matias('Serio', 'Toma. Me la dejó Aurelio aquella noche. Dijo que tú sabrías qué hacer con ella.'),
    candela('Sorprendida', '¡Su lente! Con esto veía las marcas que nadie más ve.', { da: { inventario: ['lente'] } }),
  ];

  // `entradas`: lo que dice al pulsarle, una vez, en este orden. `temas`: opciones de Candela.
  // `ensenar`: por cada cosa, variantes; vale la primera que cumpla y, si ninguna, la genérica.
  const personajes = {
    matias: {
      nombre: 'Matías',
      adios: '«Tengo que irme.»',
      entradas: [
        { id: 'matias-1', si: ACTO_1, lineas: [
          matias('Serio', '¡Ave María Purísima, qué nochecita! Veinte años de sereno y nunca había visto la plaza a oscuras.'),
          candela('Preocupada', 'Matías, ¿sabes algo de mi maestro? El taller está patas arriba y él no aparece.'),
          matias('Serio', 'Lo que sé es que el alcalde ya ha mandado pegar carteles con su cara. Dicen que fue él quien apagó la ciudad.'),
          candela('Decidida', 'Aurelio jamás haría algo así.'),
          matias('Neutral', 'Eso digo yo, zagala. Pero aquí lo que manda es el periódico.'),
          candela('Burlona', 'El periódico del cuñado del alcalde. Así cualquiera tiene siempre razón.'),
        ] },
        { id: 'matias-farola', si: { actos: [1], con: { puzles: [1] } }, lineas: [
          matias('Sonriente', '¡Mírala, como nueva! Tienes las manos de tu maestro, zagala.'),
          candela('Sonriente', 'Me debes unos churros.'),
          matias('Sonriente', 'Y te los pagaré, palabra de sereno.'),
          candela('Burlona', 'Apúntalo bien. Mañana el alcalde dirá que la arregló él.'),
        ] },
        { id: 'matias-cartel-arrancado', si: ACTO_2, lineas: [
          matias('Sonriente', 'Alguien ha arrancado el cartel de tu maestro esta noche. Yo no he visto nada. Nada de nada.'),
          candela('Sonriente', 'Claro, Matías. Nada de nada.'),
        ] },
      ],
      temas: [
        { id: 'matias-lente', lupa: true,
          texto: '«Matías, el alcalde sigue diciendo que el maestro es un criminal. Necesito con qué demostrar que no.»',
          si: { actos: [2, 3], sin: { objetos: ['lente'] } }, lineas: entregaDeLente },
        { id: 'matias-1a',texto: '«¿Qué pasó anoche exactamente?»', si: ACTO_1, lineas: [
          matias('Serio', 'Yo hacía la ronda. La fuente de la plaza se paró a las once y veinte, y la farola de Puerta Elvira a las doce menos cuarto. Lo apunté en mi libreta, como siempre.'),
          matias('Neutral', 'Lo demás no lo vi. Habrá que preguntar por ahí.', { da: { pistas: ['horas-fallos', 'horas-matias'] } }),
        ] },
        { id: 'matias-1b', texto: '«¿Cómo funcionan las farolas?»', si: ACTO_1, lineas: [
          matias('Sonriente', '¿La aprendiza del ingeniero me pregunta a mí? Ja. Mira: el motor gira hacia un lado y el engranaje de la farola tiene que girar al contrario. Si gira igual que el motor, chispazo y a oscuras.',
            // Se apunta al decirlo, sin esperar a la despedida: ya se puede abrir el puzle de la farola.
            { da: { conversacionesVistas: ['matias-1b'] } }),
          matias('Neutral', 'Esa de ahí lleva toda la noche sin encender. Si tú la arreglas, te invito a churros.'),
        ] },
        { id: 'matias-1c', texto: '«¿Has visto a Aurelio últimamente?»', si: ACTO_1, lineas: [
          matias('Serio', 'Hace tres noches. Subía hacia la Alhambra con prisa y cara de no haber dormido.'),
          matias('Neutral', 'Me dijo una cosa rara: "Si me pasa algo, cuida de la niña." Supongo que eres tú.'),
          candela('Sorprendida', '¿Eso dijo?'),
        ] },
      ],
      repites: { si: { alguna: [oido('matias-1a'), oido('matias-1b')] }, lineas: [
        matias('Neutral', 'A ver, que la memoria es lo primero que se va…'),
        matias('Neutral', 'Las farolas: el engranaje de la farola gira al revés que el motor. Si no, chispazo.', { si: oido('matias-1b') }),
        matias('Neutral', 'Anoche: la fuente, a las once y veinte; Puerta Elvira, a las doce menos cuarto.', { si: oido('matias-1a') }),
        matias('Serio', 'Y a tu maestro lo vi subir a la Alhambra hace tres noches.', { si: oido('matias-1c') }),
      ] },
      ensenar: {
        'cartel-se-busca': [
          { si: { sin: { puzles: [1] } }, lineas: [
            matias('Neutral', 'Ya lo he visto, ya. Primero demuéstrame que sabes lo que haces: esa farola sigue a oscuras.'),
          ] },
          { si: { sin: { conversaciones: ['matias-lente'] } }, id: 'matias-lente', lineas: [
            matias('Enfadado', '¡Ese papelucho! Treinta años arreglando esta ciudad y ahora es un criminal. Vergüenza le tenía que dar al alcalde.'),
            candela('Decidida', 'Así funciona: a los que arreglan la ciudad, carteles de "Se busca". A los que la exprimen, estatuas.'),
            ...entregaDeLente,
          ] },
        ],
        'llave-inglesa': [{ lineas: [
          matias('Serio', 'Es suya, la reconocería entre mil. Pero Aurelio jamás deja una herramienta tirada… a no ser que quiera que alguien la encuentre.'),
        ] }],
        'diario-aurelio': [{ lineas: [
          matias('Neutral', 'Esa letra de médico es de Aurelio, sí. Yo no le entiendo ni la lista de la compra.'),
        ] }],
        'mentira-alcalde': [{ id: 'matias-mentira', lineas: [
          matias('Enfadado', '¡Lo sabía! Y te digo otra cosa: el coche de vapor del alcalde sube a la Alhambra casi todas las noches. ¿A qué irá, con todo cerrado?'),
        ] }],
        'estrella': [{ lineas: [matias('Sonriente', 'Qué dibujo más bonito. Mi nieta hace cosas así en la escuela.')] }],
      },
      yaEnsenado: [matias('Neutral', 'Eso ya me lo enseñaste, zagala.')],
      generica: [matias('Neutral', 'No sé qué quieres que te diga de eso, zagala.')],
      repaso: {
        1: [
          matias('Neutral', 'Ojo con las calles oscuras, zagala. Hoy no me fío ni de mi sombra.'),
          matias('Sonriente', 'Lo de los churros sigue en pie, ¿eh?'),
          matias('Serio', 'Si ves algo raro, me lo cuentas. Para eso estoy.'),
        ],
        2: [
          matias('Neutral', '¿Has entrado en la Alhambra? Mi abuelo decía que de noche se oye latir. Cosas de viejos.'),
          matias('Sonriente', 'Esa cara es de estar cerca de algo. Te conozco.'),
        ],
      },
    },

    rosario: {
      nombre: 'Rosario',
      adios: '«Me voy, Rosario.»',
      entradas: [
        { id: 'rosario-1', si: ACTO_1, lineas: [
          rosario('Risueña', '¡Mi alma, la aprendiza del ingeniero! Ven, arrímate al hornillo, que esta noche la plaza está más fría que la mirada de un concejal.'),
          candela('Preocupada', 'Rosario, estoy buscando a Aurelio. ¿Sabes algo?'),
          rosario('Neutral', 'Saber, lo que se dice saber… Anoche me compró su cucurucho, como todas las noches. Luego se apagó media ciudad y él se esfumó.'),
          rosario('Cotilla', 'Y ahora el periódico dice que fue él. Mira tú qué casualidad.'),
        ] },
        { id: 'rosario-acto2', si: ACTO_2, lineas: [
          rosario('Cotilla', 'Dicen por ahí que has entrado en la Alhambra. ¿Es verdad que los palacios tienen los techos de oro?'),
          candela('Sonriente', 'De madera tallada. Pero hechos por albañiles, no por sultanes.'),
          rosario('Risueña', '¡Eso, eso! Que los palacios los levantan siempre los de abajo.'),
        ] },
      ],
      temas: [
        { id: 'rosario-1a', texto: '«¿Qué se cuenta por ahí?»', si: ACTO_1, lineas: [
          rosario('Cotilla', 'Uy, de todo. Que tu maestro se ha fugado a Madrid con una cantante de zarzuela. Eso es más falso que un billete de tres pesetas, ¡si Aurelio no sabe ni silbar!'),
          rosario('Cotilla', 'Que el alcalde ha comprado medio Albaicín para hacer un hotel para los señoritos de la Exposición. Eso es verdad.'),
          candela('Burlona', 'Claro: echan a los vecinos para que los turistas vean "el auténtico Albaicín".'),
          rosario('Indignada', '¡Y en las calderas del Sacromonte los muchachos llevan dos meses doblando turnos, sin un domingo! Para que la ciudad brille en la foto del alcalde.'),
          candela('Decidida', 'Brilla con el sudor de otros. Como siempre.'),
        ] },
        { id: 'rosario-1b', texto: '«Ponme un cucurucho, anda.»', si: ACTO_1, lineas: [
          rosario('Risueña', 'Para ti, gratis, que las de abajo nos tenemos que ayudar. Toma, calentitas.'),
          candela('Sorprendida', '(Un momento… el cucurucho es la página del periódico que habla de los apagones.)',
            { da: { inventario: ['periodico'], pistas: ['horas-fallos', 'horas-periodico'] } }),
        ] },
        { id: 'rosario-1c', texto: '«¿Viste algo raro anoche?»', si: ACTO_1, lineas: [
          rosario('Neutral', 'Raro, raro… El coche de vapor del alcalde pasó por aquí de madrugada, cuesta arriba, hacia la Alhambra. Con la Alhambra cerrada, ¿tú me dirás a qué?'),
          rosario('Cotilla', 'Y la campana de la Vela tocó como siempre. Eso no lo apaga ni el alcalde.'),
        ] },
        { id: 'rosario-mentira', texto: '«El periódico dice que Aurelio apagó la Carrera a las once.»', lupa: true,
          si: { alguna: [{ actos: [1], con: { objetos: ['periodico'] } }, { actos: [3] }] }, lineas: mentiraDelAlcalde },
      ],
      repites: { si: { alguna: [oido('rosario-1a'), oido('rosario-1c')] }, lineas: [
        rosario('Risueña', '¿Otra vez? Si es que hablo más que un loro, mi alma. A ver…'),
        rosario('Cotilla', 'Los muchachos de las calderas del Sacromonte llevan dos meses doblando turnos por la Exposición.', { si: oido('rosario-1a') }),
        rosario('Neutral', 'Y el coche del alcalde subió a la Alhambra de madrugada.', { si: oido('rosario-1c') }),
        rosario('Indignada', 'Y la Carrera se apagó a las diez; a las once tu maestro estaba aquí conmigo.', { si: oido('rosario-mentira') }),
      ] },
      ensenar: {
        'periodico': [trasElPeriodico],
        'horas-fallos': [trasElPeriodico],
        'llave-inglesa': [{ lineas: [
          rosario('Neutral', 'Eso es de tu maestro. Siempre la llevaba asomando del bolsillo, como un pañuelo de señorito.'),
        ] }],
        'diario-aurelio': [{ lineas: [rosario('Cotilla', '¿Un diario? ¿Sale alguna novia? … ¿No? Pues vaya diario más soso.')] }],
        'cartel-se-busca': [{ lineas: [
          rosario('Indignada', '¡Qué mal dibujado está! Aurelio es mucho más guapo. Y más honrado que todo el Ayuntamiento junto.'),
        ] }],
        'lente': [{ lineas: [rosario('Risueña', '¡Uy, qué lupa más grande! Con eso se te ven hasta los pensamientos.')] }],
        'estrella': [{ lineas: [
          rosario('Neutral', 'Eso parece de los azulejos de la Alhambra. Mi madre fregaba allí y me traía dibujitos así.'),
        ] }],
      },
      yaEnsenado: [rosario('Neutral', 'Ya me lo has contado, hija.')],
      generica: [rosario('Neutral', 'Ni idea, mi alma. Y mira que yo de casi todo tengo idea.')],
      repaso: {
        1: [
          rosario('Risueña', '¿Otra vez por aquí? Las castañas no se venden solas, mi alma.'),
          rosario('Cotilla', 'Si me entero de algo, tú la primera. Bueno, la segunda: primero mi vecina.'),
          rosario('Neutral', 'Abrígate, que la noche está traicionera.'),
        ],
        2: [
          rosario('Cotilla', 'La gente ya cuchichea que tu maestro es inocente. Algo habrás hecho tú.'),
          rosario('Risueña', 'Cuando todo esto acabe, castañas gratis para ti y para el sereno. Pero solo una docena.'),
        ],
      },
    },

    leandro: {
      nombre: 'Don Leandro',
      adios: '«Con permiso.»',
      entradas: [
        { id: 'leandro-discurso', si: ACTO_1, lineas: [
          leandro('Orgulloso', '¡Granadinos! Dentro de tres días, la Gran Exposición de Inventos hará de nuestra ciudad la más moderna de España.'),
          leandro('Desdeñoso', 'Y que nadie tema: el culpable de estos apagones tiene nombre. El ingeniero Aurelio, según el periódico de esta mañana, apagó la primera farola a las once en punto.'),
          leandro('Orgulloso', '¡Le encontraremos! Y Granada brillará como nunca.'),
          candela('Burlona', '(Brillará. Con el carbón que palean otros.)'),
        ] },
      ],
      temas: [
        { id: 'leandro-1a', texto: '«¿Por qué está tan seguro de que fue Aurelio?»', si: ACTO_1, lineas: [
          leandro('Desdeñoso', 'Porque lo dice el periódico, muchacha. Y porque un hombre que trabaja con las manos acaba metiéndolas donde no debe.'),
          candela('Decidida', 'Esas manos han mantenido encendida su ciudad treinta años.'),
          leandro('Neutral', 'Mi ciudad, efectivamente. Me alegra que lo tengas claro.'),
        ] },
        { id: 'leandro-1b', texto: '«¿Qué pasará si los apagones siguen?»', si: ACTO_1, lineas: [
          leandro('Orgulloso', 'No seguirán. La Exposición se inaugura con la caldera a toda potencia, cueste lo que cueste.'),
        ] },
        { id: 'leandro-1c', texto: '«Los fogoneros del Sacromonte llevan dos meses doblando turnos.»', lupa: true,
          si: { actos: [1], alguna: [oido('rosario-1a'), oido('quique-1a')] }, lineas: [
            leandro('Desdeñoso', 'El progreso exige sacrificios, señorita.'),
            candela('Burlona', 'Curioso. Siempre los hacen los mismos.'),
            leandro('Nervioso', 'Ejem. Tengo una inauguración que preparar.'),
          ] },
        { id: 'leandro-1d', texto: '«¿Qué hacía su coche en la Alhambra de madrugada?»', lupa: true,
          si: { actos: [1], alguna: [oido('rosario-1c'), oido('matias-mentira')] }, lineas: [
            leandro('Nervioso', '¿Mi coche? Inspección de obras. Asuntos de la Exposición que no te incumben.'),
            leandro('Desdeñoso', 'Un consejo, muchacha: a los de tu clase se les cierra un taller muy fácilmente. No me obligues.'),
            candela('Decidida', '(Le he puesto nervioso. Vamos bien.)'),
          ] },
      ],
      repites: { si: oido('leandro-discurso'), lineas: [
        leandro('Desdeñoso', '¿Tampoco sabes escuchar? Qué juventud.'),
        leandro('Orgulloso', 'Según el periódico, el ingeniero apagó la primera farola a las once en punto.', { si: oido('leandro-discurso') }),
        leandro('Orgulloso', 'Y la Exposición se inaugura con la caldera a toda potencia.', { si: oido('leandro-1b') }),
      ] },
      ensenar: {
        'cartel-se-busca': [{ lineas: [
          leandro('Orgulloso', 'Buen retrato, ¿verdad? Lo pagué de mi bolsillo. Bueno, del bolsillo del Ayuntamiento, que viene a ser lo mismo.'),
        ] }],
        'llave-inglesa': [{ lineas: [leandro('Desdeñoso', 'Una herramienta. Qué emocionante. Guárdala, no vayas a mancharme la levita.')] }],
        'periodico': [{ lineas: [leandro('Neutral', 'Excelente periódico. Muy… bien informado.')] }],
        'mentira-alcalde': [{ lineas: [
          leandro('Nervioso', '¿Una castañera? ¿Vas a creer a una castañera antes que a la prensa?'),
          candela('Burlona', 'Las castañeras no tienen cuñados en los periódicos.'),
        ] }],
        'estrella': [{ lineas: [leandro('Desdeñoso', 'Garabatos. Deja el arte para quien pueda pagarlo.')] }],
      },
      yaEnsenado: [leandro('Desdeñoso', 'Eso ya me lo has enseñado, muchacha. No mejora con la repetición.')],
      generica: [leandro('Desdeñoso', 'No tengo tiempo para baratijas, señorita.')],
      repaso: {
        1: [
          leandro('Orgulloso', '¿Más preguntas? Pide cita en el Ayuntamiento. Hay lista de espera… de unos años.'),
          leandro('Desdeñoso', '¿No tienes ningún taller que barrer?'),
          leandro('Neutral', 'Sonríe, muchacha: estás ante el futuro de Granada.'),
        ],
      },
    },
  };

  const quique = linea('quique');
  const whitfield = linea('whitfield');
  const remedios = linea('remedios');

  // Quique, Acto I. El diario se puede contar desde su opción o enseñándoselo.
  const diarioAQuique = [
    quique('Neutral', 'Yo no sé leer tanta letra junta. ¿Qué pone?'),
    candela('Neutral', '"Si me pasa algo, Candela sabrá dónde buscar."'),
    quique('Asustado', '¿Entonces le ha pasado algo de verdad?'),
    candela('Decidida', 'Por eso necesito que me ayudes.'),
    quique('Neutral', 'Vale. Una vez el maestro me dijo, riéndose: "Las cosas importantes las escondo donde el tiempo se para." Yo no lo entendí. ¿Tú sí?'),
    candela('Pensativa', '(Donde el tiempo se para…)'),
  ];
  const quiqueYaEnsenado = [quique('Pícaro', 'Eso ya lo he visto, señorita. La segunda vez se cobra.')];

  personajes.quique = {
    nombre: 'Quique',
    adios: '«Luego vuelvo.»',
    entradas: [
      { id: 'quique-1', si: ACTO_1, lineas: [
        quique('Neutral', 'Alto ahí. El taller está cerrado. Órdenes del maestro.'),
        candela('Sonriente', 'Quique, soy yo. Su aprendiza, ¿te acuerdas? La que te arregló el pajarito.'),
        quique('Pícaro', 'Me acuerdo, señorita. Pero el maestro dijo que no le contara nada a nadie. Y "nadie" eres tú también.'),
      ] },
      { id: 'quique-acto2', si: ACTO_2, lineas: [
        quique('Asustado', 'Señorita… mi padre dice que bajo la colina de la Alhambra se oyen golpes, como un tambor. Que el alcalde les ha prohibido hablar de eso.'),
        quique('Asustado', 'Si se entera de que lo he contado, le echan. Y entonces no comemos.'),
        candela('Decidida', 'Nadie va a echar a tu padre por decir la verdad. Te lo prometo.'),
      ] },
    ],
    temas: [
      { id: 'quique-1a', texto: '«¿Qué haces aquí tan temprano?»', si: ACTO_1, lineas: [
        quique('Neutral', 'Hago recados para el maestro. Me paga en monedas de verdad, no en promesas como en la fábrica.'),
        quique('Neutral', 'Mi padre está en las calderas del Sacromonte, doblando turnos por la Exposición. Casi no le veo.'),
        candela('Burlona', '¿Y el alcalde cuántos turnos dobla? … Ah, ya. Ninguno.'),
        quique('Pícaro', 'Ya no voy a la escuela. Total, leer no da de comer.'),
        candela('Decidida', 'Cuando esto acabe, te enseño yo. Los libros no son solo de los señoritos.'),
      ] },
      { id: 'quique-1b', texto: '«¿Viste algo anoche?»', si: ACTO_1, lineas: [
        quique('Pícaro', 'Puede. Pero la información cuesta, señorita. Estoy creciendo, ¿sabes?'),
        candela('Pensativa', '(Tendré que conseguirle algo de comer…)', { si: { sin: { objetos: ['periodico'] } } }),
      ] },
      { id: 'quique-1c', texto: '«Te cambio unas castañas por lo que sepas.»', lupa: true,
        si: { actos: [1], con: { objetos: ['periodico'], conversaciones: ['quique-1b'] } }, lineas: [
          quique('Contento', '¡Castañas de la Rosario! Trato hecho.'),
          quique('Neutral', 'Anoche llevaba un recado a la Plaza Larga y se apagaron todas las farolas de golpe, a las once en punto, que lo oí en el reloj de la iglesia.'),
          quique('Asustado', 'Y a las once y media mi padre volvió a casa antes de tiempo, muy blanco. Dijo que la caldera grande del Sacromonte se había parado sola y que no lo contara.',
            { da: { pistas: ['horas-fallos', 'horas-quique'] } }),
        ] },
      { id: 'quique-2', texto: '«Mira: es el diario de Aurelio.»', lupa: true,
        si: { actos: [1, 2, 3], con: { objetos: ['diario-aurelio'] } }, lineas: diarioAQuique },
    ],
    repites: { si: { alguna: [oido('quique-1c'), oido('quique-2')] }, lineas: [
      quique('Pícaro', 'Te lo repito gratis, porque eres tú.'),
      quique('Neutral', 'La Plaza Larga se apagó a las once. La caldera de mi padre se paró a las once y media.', { si: oido('quique-1c') }),
      quique('Neutral', 'Y el maestro esconde las cosas "donde el tiempo se para".', { si: oido('quique-2') }),
    ] },
    ensenar: {
      'diario-aurelio': [
        { si: oido('quique-2'), lineas: quiqueYaEnsenado },
        { id: 'quique-2', lineas: diarioAQuique },
      ],
      'lente': [{ lineas: [quique('Contento', '¡Con eso el maestro me enseñó una pulga una vez! Era enorme. Y muy fea.')] }],
      'llave-inglesa': [{ lineas: [
        quique('Neutral', 'Esa no la deja nunca. Si la ha soltado, es porque quería que alguien la encontrara.'),
      ] }],
      'cartel-se-busca': [{ lineas: [quique('Pícaro', 'Anoche arranqué uno. Bueno, tres. Había veinte.')] }],
      'periodico': [{ lineas: [
        quique('Neutral', 'Mi padre dice que los periódicos los escriben los que mandan para que los demás se lo creamos.'),
      ] }],
      'mentira-alcalde': [{ lineas: [quique('Contento', '¡Lo sabía! El maestro no apaga ni una vela sin avisar.')] }],
    },
    yaEnsenado: quiqueYaEnsenado,
    generica: [quique('Pícaro', 'Ni idea. Pero por una moneda me invento algo.')],
    repaso: {
      1: [
        quique('Pícaro', '¿Más preguntas? Hoy tengo tarifa reducida.'),
        quique('Neutral', 'Yo vigilo el taller. Nadie entra sin pasar por mí.'),
        quique('Contento', 'Mira, el pajarito todavía canta. Lo arreglaste bien.'),
      ],
      2: [
        quique('Asustado', 'Ten cuidado ahí arriba, señorita.'),
        quique('Neutral', 'Cuando vuelva el maestro, ¿me dejaréis ver el invento grande?'),
      ],
    },
  };

  // Mr. Whitfield, Acto I. El favor (arreglar el cierre) dará paso al puzle 4.
  const favorAWhitfield = [
    candela('Decidida', 'Un tornillo flojo y la bisagra torcida. Un momento…'),
    whitfield('Entusiasmado', '¡Extraordinario! ¿Cuánto le debo, señorita?'),
    candela('Sonriente', 'En mi barrio esto se arregla gratis, entre vecinos. Aunque un ratito de telescopio no estaría mal.'),
    whitfield('Entusiasmado', '¡Todo suyo! Cuidado con el enfoque, que es caprichoso como un poeta.'),
  ];
  const sinFavor = { sin: { conversaciones: ['whitfield-favor'] } };

  personajes.whitfield = {
    nombre: 'Mr. Whitfield',
    adios: '«Buenas noches, Mr. Whitfield.»',
    entradas: [
      { id: 'whitfield-1', si: ACTO_1, lineas: [
        whitfield('Entusiasmado', '¡Ah, la aprendiza de Aurelio! Llega usted justo a tiempo para la mejor vista de Granada. Splendid, ¿verdad?'),
        whitfield('Ofendido', 'Aunque esta noche tengo una tragedia: el cierre de mi cuaderno se ha roto y las páginas se me escapan con el viento. ¡Diez años de dibujos, my dear!'),
      ] },
      { id: 'whitfield-3', si: { actos: [1], con: { puzles: [4] } }, lineas: [
        whitfield('Misterioso', '¿Y bien? ¿Qué ha visto?'),
        candela('Pensativa', 'Destellos largos y cortos, por grupos. Como si alguien contara algo.'),
        whitfield('Entusiasmado', '¿Código Morse? No… el Morse no se escribe así. ¡Un misterio! Esto va directo a mi libro.'),
      ] },
      { id: 'whitfield-acto2', si: ACTO_2, lineas: [
        whitfield('Ofendido', '¡Ha entrado usted en la Alhambra! Diez años pidiendo permiso y a mí no me dejan pasar de la puerta. Shocking.'),
        candela('Burlona', 'Será que no tiene usted cara de albañil.'),
      ] },
    ],
    temas: [
      { id: 'whitfield-mosaico', texto: '«En la Puerta de la Justicia hay un mosaico roto.»', lupa: true,
        si: { actos: [2], con: { conversaciones: ['mosaico-visto'] } }, lineas: [
          whitfield('Entusiasmado', '¿El de la mano dorada? ¡Lo dibujé hace diez años, cuando aún estaba entero! Espere…'),
          whitfield('Neutral', 'Aquí está. Lléveselo; a mí ya me lo sé de memoria.', { da: { pistas: ['dibujo-mosaico'] } }),
        ] },
      { id: 'whitfield-1a', texto: '«¿Qué dibuja?»', si: ACTO_1, lineas: [
        whitfield('Entusiasmado', '¡La Alhambra, naturalmente! Y las cuevas del Sacromonte, con su pobreza tan… pintoresca.'),
        candela('Burlona', 'Pintoresca desde el mirador. Desde dentro se llama humedad.'),
        whitfield('Ofendido', 'Touché, señorita. Lo apuntaré. Aunque a mi editor no le va a gustar.'),
      ] },
      { id: 'whitfield-1b', texto: '«¿Vio algo anoche?»', si: ACTO_1, lineas: [
        whitfield('Ofendido', '¡Vaya si lo vi! Estaba dibujando la farola del mirador y se apagó a mitad de un arco. Las diez y cuarto, lo anoté en el margen.',
          { da: { pistas: ['horas-fallos', 'horas-whitfield'] } }),
        whitfield('Misterioso', 'Pero eso no es lo más curioso. A ningún ingeniero vi yo… pero cada noche, a las once y cuarto, la torre del espejo parpadea como un faro.'),
        candela('Pensativa', '(Parpadea… ¿como una señal?)'),
      ] },
      { id: 'whitfield-1c', texto: '«¿Me presta el telescopio?»', si: { actos: [1], ...sinFavor }, lineas: [
        whitfield('Ofendido', 'My dear, un telescopio inglés es como un paraguas inglés: no se presta.'),
        whitfield('Neutral', 'Aunque… si alguien me arreglara este cierre, mi gratitud sería tan grande como mi telescopio.'),
      ] },
      { id: 'whitfield-favor', texto: '«Déjeme ver ese cierre.»', lupa: true,
        si: { actos: [1], con: { objetos: ['llave-inglesa'] } }, lineas: favorAWhitfield },
    ],
    repites: { si: { alguna: [oido('whitfield-1b'), oido('whitfield-1c')] }, lineas: [
      whitfield('Neutral', 'Of course. Repasemos, como buenos investigadores.'),
      whitfield('Neutral', 'La farola del mirador se apagó a las diez y cuarto.', { si: oido('whitfield-1b') }),
      whitfield('Misterioso', 'Y la torre del espejo parpadea cada noche a las once y cuarto.', { si: oido('whitfield-1b') }),
      whitfield('Neutral', 'Y mi telescopio, para quien me arregle este cierre.', { si: { ...oido('whitfield-1c'), ...sinFavor } }),
    ] },
    ensenar: {
      'llave-inglesa': [
        { si: sinFavor, id: 'whitfield-favor', lineas: favorAWhitfield },
        { lineas: [whitfield('Entusiasmado', '¡La herramienta milagrosa! Mi cuaderno le estará eternamente agradecido.')] },
      ],
      'estrella': [{ lineas: [
        whitfield('Entusiasmado', '¡Una estrella de ocho puntas! Como las de los alicatados nazaríes. ¿Dónde la ha encontrado?'),
      ] }],
      'cartel-se-busca': [{ lineas: [
        whitfield('Neutral', 'Ese caballero me reparó el telescopio el verano pasado. No tiene cara de criminal; tiene cara de ingeniero, que es peor para dormir.'),
      ] }],
      'lente': [{ lineas: [whitfield('Entusiasmado', '¡Qué pulido! Ni en Londres hacen lentes así.')] }],
      'periodico': [{ lineas: [
        whitfield('Neutral', 'Leo los periódicos españoles para practicar el idioma. Este practica sobre todo la adulación.'),
      ] }],
      'mentira-alcalde': [{ lineas: [
        whitfield('Ofendido', 'Shocking! En Inglaterra los alcaldes también mienten, pero con mejor caligrafía.'),
      ] }],
    },
    yaEnsenado: [whitfield('Neutral', 'Ya me lo ha enseñado, señorita. Muy interesante… también la primera vez.')],
    generica: [whitfield('Neutral', 'I beg your pardon? Me temo que de eso no sé nada, señorita.')],
    repaso: {
      1: [
        whitfield('Entusiasmado', '¿Ha visto qué luz tiene la Sierra esta noche? Splendid.'),
        whitfield('Neutral', 'Si alguna vez escribo su historia, ¿cómo quiere que la llame? ¿"La aprendiza del vapor"?'),
        whitfield('Misterioso', 'Granada guarda más secretos que mi cuaderno. Y eso es mucho decir.'),
      ],
      2: [
        whitfield('Ofendido', 'Sigo sin poder entrar en la Alhambra. Quizá me haga albañil.'),
        whitfield('Entusiasmado', '¡Cuénteme qué hay dentro cuando pueda! Para el libro, naturalmente.'),
      ],
    },
  };

  // Doña Remedios, antes de entrar: da el alto y despide (`sinTurno`). La entrada no tiene id: se repite siempre.
  // Con el Vapor nocturno, la Estrella y el Diario empieza `puerta` (puzle 5): tres objeciones seguidas,
  // cada una con frases que fallan y la prueba (id de lo que se enseña) que la rebate.
  personajes.remedios = {
    nombre: 'Doña Remedios',
    adios: '«Gracias, Doña Remedios.»',
    sinTurno: ACTO_1,
    puerta: {
      si: { actos: [1], con: { pistas: ['vapor-nocturno', 'estrella'], objetos: ['diario-aurelio'] } },
      fallo: [remedios('Severa', 'Vuelve cuando tengas algo mejor, muchacha.')],
      objeciones: [
        {
          frases: ['«Solo quiero echar un vistazo.»', '«Busco a mi maestro, Aurelio.»', '«Soy ingeniera, vengo a revisar las calderas.»'],
          prueba: 'vapor-nocturno',
          acierto: [
            candela('Decidida', 'De noche sale vapor de una de sus torres. Y esa torre no tiene calderas.'),
            remedios('Neutral', '… Eso es cierto. Yo también lo he visto. Pero todo esto es cosa de tu maestro, lo dice el periódico.'),
          ],
        },
        {
          // `vuelta` sustituye al alto cuando se vuelve tras fallar en esta objeción.
          vuelta: [remedios('Severa', '¿Tú otra vez? Te lo repito: todo esto es cosa de tu maestro, lo dice el periódico.')],
          frases: ['«El periódico no sabe nada.»', '«Aurelio es inocente, se lo juro.»', '«¿Usted se cree todo lo que lee?»'],
          prueba: 'diario-aurelio',
          acierto: [
            candela('Preocupada', 'Mire lo que escribió: "No está roto. Está gritando." Aurelio no rompía nada: intentaba ayudar.'),
            remedios('Neutral', 'Está gritando… Puede ser. Pero ¿qué tiene que ver todo eso con mi Alhambra?'),
          ],
        },
        {
          vuelta: [remedios('Severa', '¿Tú otra vez? Aún no me has dicho qué tiene que ver todo eso con mi Alhambra.')],
          frases: ['«El vapor sale de aquí, ¿no?»', '«Mi maestro subió aquí hace tres noches.»', '«Es una corazonada.»'],
          prueba: 'estrella',
          acierto: [
            remedios('Asombrada', 'Esta estrella… es la de los azulejos de esta misma puerta. ¿De dónde la has sacado?'),
            candela('Decidida', 'Uniendo los lugares que se apagaron, por orden de hora.'),
            remedios('Sonriente', 'Entonces la Alhambra te estaba llamando. Pasa, muchacha. Y que no te vea el alcalde.'),
          ],
        },
      ],
    },
    entradas: [
      { si: ACTO_1, lineas: [
        remedios('Severa', 'Alto. La Alhambra está cerrada por la Exposición, órdenes del alcalde. ¿Qué se te ha perdido aquí, muchacha?'),
      ] },
      { id: 'remedios-acto2', si: ACTO_2, lineas: [
        remedios('Severa', 'Mira lo que le han hecho: chimeneas de cobre en un palacio de siete siglos. Como ponerle un sombrero de copa a una abuela.'),
        candela('Burlona', 'Y luego dirán que los que no respetan nada son los de abajo.'),
        remedios('Sonriente', 'Los de abajo la construyeron, muchacha. Alarifes, carpinteros, alicatadores. Los sultanes solo pusieron el nombre.'),
      ] },
    ],
    temas: [
      { id: 'remedios-2a', texto: '«¿Qué es esa mano tallada en el arco?»', si: ACTO_2, lineas: [
        remedios('Neutral', 'La mano de fuera y la llave de dentro. Dice la leyenda que el día que la mano alcance la llave, la Alhambra caerá.'),
        remedios('Severa', 'Con tanta caldera, no me extrañaría que el alcalde le diera un empujoncito.'),
      ] },
      { id: 'remedios-2b', texto: '«¿Ha oído hablar de un "corazón" bajo la colina?»', si: ACTO_2, lineas: [
        remedios('Neutral', 'Mi abuela contaba que los alarifes construyeron bajo la colina un corazón de agua y bronce que daba vida a los palacios. Que dormía desde hace siglos.'),
        remedios('Sonriente', 'Cuentos de viejas. Aunque últimamente, de noche… se oye algo. Como un tambor muy hondo.'),
      ] },
      // Con el mosaico entero se lee la inscripción y, después, se puede preguntar por los leones.
      { id: 'remedios-inscripcion', texto: '«¿Qué pone en la inscripción del mosaico?»', lupa: true,
        si: { actos: [2], con: { puzles: [6] } }, lineas: [
          remedios('Asombrada', '¡Hacía cincuenta años que no veía esa inscripción entera! Dice así: "Cuando la mano abra el agua, el Corazón despertará."',
            { da: { pistas: ['inscripcion'] } }),
          candela('Pensativa', 'La mano… ¿como la del arco?'),
          remedios('Neutral', 'Quizá. Los alarifes nunca ponían nada al azar.'),
        ] },
      { id: 'remedios-leones', texto: '«¿Qué sabe de los leones?»', lupa: true,
        si: { actos: [2], con: { conversaciones: ['remedios-inscripcion'] } }, lineas: [
          remedios('Sonriente', 'Los leones de la fuente marcaban las horas: cada uno echaba agua a la suya. Y contaban como contaban los viejos, con las manos.'),
          remedios('Neutral', 'La mano entera vale cinco. Cada dedo, uno. Así de sencillo, y así de antiguo.'),
          candela('Sorprendida', '(¡Los destellos largos y cortos de la torre! Largo, una mano. Corto, un dedo…)'),
        ] },
    ],
    repites: { si: { alguna: [oido('remedios-2b'), oido('remedios-inscripcion'), oido('remedios-leones')] }, lineas: [
      remedios('Severa', 'A tu edad yo me lo aprendía todo a la primera. Escucha bien.'),
      remedios('Neutral', 'Bajo la colina hay un corazón de agua y bronce. Eso decía mi abuela.', { si: oido('remedios-2b') }),
      remedios('Neutral', '"Cuando la mano abra el agua, el Corazón despertará."', { si: oido('remedios-inscripcion') }),
      remedios('Sonriente', 'Y los leones cuentan con las manos: la mano entera, cinco; cada dedo, uno.',
        { si: oido('remedios-leones') }),
    ] },
    ensenar: {
      'ritmo': [{ si: { sin: { conversaciones: ['remedios-leones'] } }, lineas: [
        remedios('Neutral', 'Largos y cortos… Pregúntame por los leones, muchacha, y quizá te ayude.'),
      ] }],
      'dibujo-mosaico': [{ lineas: [
        remedios('Sonriente', '¿Lo dibujó el inglés? Diez años pidiéndome entrar. Dile que el martes, si se porta bien.'),
      ] }],
      'lente': [{ lineas: [
        remedios('Neutral', 'Aurelio venía con esa lente a mirar los azulejos durante horas. Decía que estaban "escritos".'),
      ] }],
      'mentira-alcalde': [{ lineas: [
        remedios('Severa', 'No me sorprende. Ese hombre mentiría hasta al reloj de la Vela.'),
      ] }],
      'cartel-se-busca': [{ lineas: [
        remedios('Severa', 'Aurelio es la única persona que entra aquí y se limpia los pies. Ese cartel es una vergüenza.'),
      ] }],
    },
    yaEnsenado: [remedios('Severa', 'Ya lo he visto, muchacha. Tengo buena memoria y poca paciencia.')],
    generica: [remedios('Neutral', 'Eso no es de mi palacio, muchacha. No sé decirte.')],
    repaso: {
      2: [
        remedios('Neutral', 'Pisa por las losas, no por los azulejos. Llevan aquí más que tú y que yo juntas.'),
        remedios('Severa', 'Si oyes pasos de levita, escóndete.'),
        remedios('Sonriente', 'Hacía años que nadie miraba estas paredes con tanta atención. Me alegra.'),
      ],
    },
  };

  // En el Acto III los de arriba repiten las frases del Acto II (el mapa sigue funcionando).
  for (const id of ['matias', 'rosario', 'quique', 'whitfield', 'remedios']) personajes[id].repaso[3] = personajes[id].repaso[2];

  const ACTO_3 = { actos: [3] };
  const joaquin = linea('joaquin');
  const aurelio = linea('aurelio');

  // El testimonio sale de su opción o enseñándole la mentira; la válvula C solo se cuenta si aún hace falta.
  const testimonioDeJoaquin = [
    candela('Decidida', 'El alcalde mintió en el periódico para culpar a Aurelio. Si miente en eso, miente en todo.'),
    candela('Decidida', 'Y le prometí a su hijo que nadie le echaría por decir la verdad.', { si: oido('quique-acto2') }),
    joaquin('Cansado', '… Dos meses. Dos meses sin un domingo, para que ese hombre corte una cinta.'),
    joaquin('Decidido', 'Leandro baja cada noche con su linterna de plata. Mandó cerrar las válvulas de seguridad para que nadie pudiera bajar la presión. "Cueste lo que cueste", dice.'),
    joaquin('Decidido', 'Aurelio intentó pararle. Le dijo que la máquina de abajo iba a reventar. Leandro se rió en su cara.'),
    candela('Burlona', 'Los que más saben de una máquina son los que la alimentan. Y nunca les pregunta nadie.',
      { da: { pistas: ['testimonio-joaquin'] } }),
    joaquin('Cansado', 'Una cosa más. La válvula C está trucada: no mueve lo que dice su placa. Mueve el uno y el tres.',
      { si: { sin: { puzles: [8] } } }),
  ];
  const genericaDeJoaquin = [joaquin('Cansado', 'No sé, chiquilla. Yo solo sé de calderas.')];

  personajes.joaquin = {
    nombre: 'Joaquín',
    adios: '«Volveré.»',
    entradas: [
      { id: 'joaquin-1', si: ACTO_3, lineas: [
        joaquin('Asustado', '¿Quién anda ahí? … Una chiquilla. Aquí abajo no pinta nada nadie, vete por donde has venido.'),
        candela('Decidida', 'No me voy a ir. Algo pasa con la caldera y usted lo sabe.'),
        joaquin('Cansado', 'Lo que yo sepa no le importa a nadie. Yo paleo, cierro válvulas y me callo. Así como.'),
      ] },
      { id: 'joaquin-3', si: { actos: [3], con: { puzles: [8], conversaciones: ['joaquin-2'] } }, lineas: [
        joaquin('Aliviado', 'Lo has hecho, chiquilla. Ahora… ¿de verdad no me echarán si hablo?'),
        candela('Burlona', 'Si le echan a usted, que echen a todos. A ver quién palea entonces.'),
        joaquin('Aliviado', 'Ja. Eso me lo voy a apuntar para la próxima asamblea.'),
      ] },
      { id: 'joaquin-3-sin-testimonio', si: { actos: [3], con: { puzles: [8] }, sin: { conversaciones: ['joaquin-2'] } },
        lineas: [joaquin('Asustado', 'Has abierto el paso… Yo no he visto nada. No me metas en esto.')] },
    ],
    temas: [
      { id: 'joaquin-1a', texto: '«¿Qué pasa aquí abajo?»', si: ACTO_3, lineas: [
        joaquin('Asustado', 'Golpes. Cada noche, más fuertes. Como un corazón enorme debajo de los pies.'),
        joaquin('Cansado', 'Y nosotros, a subir la presión. Órdenes. No me preguntes de quién.'),
      ] },
      { id: 'joaquin-1b', texto: '«¿Cómo paso al otro lado?»', si: { actos: [3], sin: { puzles: [8] } }, lineas: [
        joaquin('Cansado', 'Por ahí, si consigues que los cuatro manómetros marquen bien. Llevo toda la noche intentándolo. Allá tú.'),
      ] },
      { id: 'joaquin-1c', texto: '«Usted es el padre de Quique, ¿verdad?»', si: ACTO_3, lineas: [
        joaquin('Asustado', '¿Conoces a mi Quique? ¿Está bien? ¿Ha comido?'),
        candela('Sonriente', 'Está bien. Vigilando el taller de Aurelio como un general. Y castañas, por lo menos, ha comido.'),
        joaquin('Cansado', '… Es buen chiquillo. Por él me callo, ¿entiendes? Si me echan, no comemos.'),
      ] },
      { id: 'joaquin-2', texto: '«El alcalde le ha mentido a toda Granada.»', lupa: true,
        si: { actos: [3], con: { pistas: ['mentira-alcalde'] } }, lineas: testimonioDeJoaquin },
    ],
    repites: { si: oido('joaquin-2'), lineas: [
      joaquin('Cansado', 'La C. La placa miente. Mueve el uno y el tres. Y el resto, como dicen sus placas.'),
    ] },
    ensenar: {
      'mentira-alcalde': [{ si: { sin: { conversaciones: ['joaquin-2'] } }, id: 'joaquin-2', lineas: testimonioDeJoaquin }],
      'orden-presion-maxima': [{ lineas: [
        joaquin('Asustado', 'Esa firma la he visto en todos los partes de turno. Es la suya. Guárdala bien.'),
      ] }],
      'diario-aurelio': [{ lineas: [
        joaquin('Cansado', 'Aurelio bajaba a hablar con nosotros. Era el único de arriba que preguntaba cómo estábamos.'),
      ] }],
      'cartel-se-busca': [{ lineas: [joaquin('Cansado', 'Le culpan a él para no culparse ellos. Lo de siempre.')] }],
    },
    yaEnsenado: [joaquin('Cansado', 'Eso ya me lo has enseñado, chiquilla.')],
    generica: genericaDeJoaquin,
    repaso: {
      3: [
        joaquin('Cansado', 'Ve con cuidado. El suelo tiembla cada vez más.'),
        joaquin('Decidido', 'Lo que tengas que hacer, hazlo rápido.'),
      ],
    },
  };

  const genericaDeAurelio = [aurelio('Neutral', 'Interesante, pero ahora tenemos un corazón que salvar.')];

  // La revelación es obligatoria: sin despedida hasta oír los tres temas, y entonces queda apuntada.
  personajes.aurelio = {
    nombre: 'Aurelio',
    adios: '«Volveré.»',
    obligatoria: 'revelacion-terminada',
    // Si la acusación quedó sin ganar (se recargó a medias o se perdió), Aurelio la vuelve a ofrecer.
    acusacion: {
      si: { actos: [3], con: { conversaciones: ['revelacion-terminada'] }, sin: { conversaciones: ['acusacion-ganada'] } },
      lista: { texto: '«Estoy lista. Que venga el alcalde.»', lineas: [aurelio('Orgulloso', 'Esa es mi aprendiza.')] },
      todaviaNo: { texto: '«Todavía no.»', lineas: [aurelio('Neutral', 'Ve con cuidado, niña.')] },
    },
    entradas: [
      { id: 'aurelio-reencuentro', si: ACTO_3, lineas: [
        aurelio('Preocupado', '¿Candela? ¿Cómo… cómo has llegado hasta aquí?'),
        candela('Emocionada', '¡Maestro! Siguiendo tus manías: la llave inglesa, el reloj parado, la luz de la torre…'),
        aurelio('Orgulloso', 'Sabía que lo harías. Perdóname por dejarte sola, niña. No tenía otra forma.'),
      ] },
      // Tras el final malo, si Candela elige volver a investigar.
      { id: 'aurelio-investigar', si: { actos: [3], con: { conversaciones: ['volver-a-investigar'] } }, lineas: [
        aurelio('Serio', 'Aún hay tiempo, Candela. La presión aguanta unas horas más; yo me quedo vigilándola.'),
        aurelio('Neutral', 'Busca lo que nos faltó. Cuando lo tengas, vuelve y que venga el alcalde.'),
      ] },
    ],
    temas: [
      { id: 'aurelio-1a', texto: '«¿Qué es esto?»', si: ACTO_3, lineas: [
        aurelio('Serio', 'Esto no es una caldera, Candela. Es el Corazón: un mecanismo que construyeron los alarifes nazaríes hace siete siglos. Mueve el agua de toda la colina.'),
        aurelio('Neutral', 'Los ingenieros del alcalde lo forraron de hierro y le engancharon calderas sin entender lo que era. Llevaba siglos dormido… y lo despertaron a golpes.'),
        candela('Sorprendida', 'Por eso los fallos dibujan una estrella. Y la torre parpadea. ¡Está pidiendo ayuda!'),
        aurelio('Orgulloso', 'Exacto. Habla como hablaban sus constructores: con estrellas, con agua y con manos.'),
      ] },
      // El cuaderno tacha la ficha de Aurelio con este id.
      { id: 'revelacion', texto: '«¿Por qué apagabas la ciudad?»', si: ACTO_3, lineas: [
        aurelio('Preocupado', 'Leandro lo está forzando para su Exposición. Si sube la presión un poco más, el Corazón revienta y se lleva media Alhambra.'),
        aurelio('Serio', 'Cada farola que apago, cada fuente que paro, le quita un poco de presión. Es lo único que podía hacer sin las válvulas de seguridad.'),
        aurelio('Serio', 'Y no elijo yo cuáles: él me lo dice. Apago lo que se le ahoga, en el orden en que se le ahoga. Por eso sale su estrella.'),
        candela('Decidida', 'Así que mientras él inaugura, tú salvas la ciudad. Y encima te ponen un cartel.'),
        aurelio('Neutral', 'Los carteles se despegan, niña. Las ciudades, cuando se rompen, no.'),
      ] },
      { id: 'aurelio-1c', texto: '«¿Por qué te escondiste?»', si: ACTO_3, lineas: [
        aurelio('Preocupado', 'Si me detenían, nadie bajaría la presión. Y nadie habría creído a un viejo ingeniero contra el alcalde.'),
        aurelio('Orgulloso', 'Pero a una aprendiza con pruebas, quizá sí.'),
      ] },
    ],
    repites: { si: oido('aurelio-1a'), lineas: [
      aurelio('Neutral', 'Con calma, como en el taller.'),
      aurelio('Neutral', 'El Corazón habla con estrellas, con agua y con manos.', { si: oido('aurelio-1a') }),
      aurelio('Serio', 'Si la presión sube más, revienta. Leandro cerró las válvulas de seguridad.', { si: oido('revelacion') }),
    ] },
    ensenar: {
      'llave-inglesa': [{ lineas: [aurelio('Orgulloso', 'La dejé junto a esa farola para ti. Sabía que la encontrarías.')] }],
      'lente': [{ lineas: [aurelio('Neutral', 'Así que Matías te la dio. Buen hombre, el sereno.')] }],
      'orden-presion-maxima': [{ lineas: [
        aurelio('Serio', 'La escondí en el reloj por si me pasaba algo. Con esto, Leandro no tiene escapatoria.'),
      ] }],
    },
    yaEnsenado: [aurelio('Neutral', 'Ya lo he visto, niña. Me distraigo, pero no tanto.')],
    generica: genericaDeAurelio,
    repaso: {},
  };

  // Pensamientos al pulsar el gentío: sale uno al azar, sin repetir el anterior.
  const gentio = [
    candela('Burlona', '(Los que aplauden han venido en coche. Los de atrás, andando desde el turno de noche.)'),
    candela('Burlona', '(Las chisteras aplauden y las gorras bostezan. Ya sé quién paga la Exposición.)'),
    candela('Pensativa', '(Si mañana se parasen las calderas, los de delante ni se enterarían. Los de detrás, sí.)'),
  ];

  Juego.datos.personajes = personajes;
  Juego.datos.ensenables = ensenables;
  Juego.datos.tecleos = tecleos;
  Juego.datos.gentio = gentio;

  if (typeof module !== 'undefined') module.exports = { personajes, ensenables, tecleos, gentio };
}
