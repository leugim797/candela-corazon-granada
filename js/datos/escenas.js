// Qué hay en cada pantalla (DOCUMENTO-DISENO.md, "Escenas y zonas"). Medidas en px del lienzo de 1280×720.
// `si` es la condición para que algo esté: { actos, con, sin }; `con` y `sin` admiten objetos, puzles, pistas,
// conversaciones y engranajes. Sin `si`, está siempre.
{
  globalThis.Juego ??= {};
  Juego.datos ??= {};

  const ACTO_1 = { actos: [1] };
  const DESDE_ACTO_2 = { actos: [2, 3] };

  // Comentarios de Candela, copiados de GUION-DIALOGOS.md. Con dos textos, el segundo sale al volver a pulsar.
  const comentario = (expresion, texto) => ({ expresion, texto });
  const comentarios = {
    'PN-farola': [comentario('pensativa', '(La farola de la que habla todo el mundo. Antes de meterle mano, mejor preguntar a Matías cómo funcionan.)')],
    'PN-farola-ok': [comentario('sonriente', '(Luz otra vez. Y sin cobrar un real al Ayuntamiento.)')],
    'PN-cartel': [comentario('preocupada', '(«Se busca» al maestro, como si fuera un bandolero. Y ni siquiera se le parece. Me lo llevo.)')],
    'PN-tablon': [comentario('neutral', '(El tablón de los anuncios. Ahora solo quedan las chinchetas.)')],
    'PN-fuente': [
      comentario('preocupada', '(La fuente parada. Sin su rumor, la plaza parece otra.)'),
      comentario('pensativa', '(Se paró a la vez que las farolas. Las fuentes no se paran solas… ¿o sí?)'),
    ],
    'PN-reloj': [comentario('neutral', '(El reloj del palacio va en hora. Lo único en esta plaza que funciona como debe.)')],
    'PN-engranaje': [comentario('sonriente', '(¡Un engranaje de latón! Me lo guardo: si un problema se me atraganta, con él puedo pensarlo mejor. Seguro que hay más escondidos por la ciudad.)')],
    // Don Leandro, "2. Acto II": la tarima vacía.
    'PN-tarima': [comentario('pensativa', '(La tarima vacía y las banderolas sin nadie. ¿Dónde estará "inspeccionando obras" a estas horas?)')],
    'CD-farola': [comentario('sorprendida', '(La portezuela abierta y el mecanismo desconectado a mano. Esto no se ha roto: lo ha apagado alguien que sabía lo que hacía.)')],
    'CD-farolas': [comentario('neutral', '(Matías ha vuelto a encender las de la calle. Solo esta sigue muerta.)')],
    'CD-rio': [comentario('pensativa', '(El Darro baja con poca agua. Como si algo, colina arriba, se la estuviera bebiendo.)')],
    'CD-llave': [comentario('sorprendida', '(Esta llave inglesa es de Aurelio. Él nunca deja una herramienta tirada…)')],
    'TA-diario': [comentario('emocionada', '(¡El diario del maestro! Aquí apunta todo… con esa letra que solo entiendo yo.)')],
    'TA-reloj': [comentario('pensativa', '(Las cuatro menos cuarto. Lleva parado desde que tengo memoria; el maestro nunca quiso arreglarlo.)')],
    'TA-cajon': [comentario('decidida', '(El escondite del maestro, abierto. Ya no guarda secretos.)')],
    'TA-ventana': [comentario('pensativa', '(La Alhambra desde aquí. El maestro decía que era la máquina más bonita jamás construida. Nunca supe si hablaba en broma.)')],
    'TA-torno': [comentario('sonriente', '(Mi torno. Aquí hice mi primera pieza… y mi primer desastre.)')],
    'MI-telescopio': [comentario('pensativa', '(Un telescopio inglés de los buenos. Con esto se verían hasta las tejas de la Alhambra… si su dueño me dejara.)')],
    'MI-telescopio-ok': [comentario('pensativa', '(De esa torre sale vapor cada noche… y Whitfield dice que allí no ha visto a ningún ingeniero. ¿Quién alimenta una caldera que nadie atiende?)')],
    'MI-caballete':[comentario('neutral', '(Una Alhambra a medio pintar. Muy bonita. Sin una sola chimenea, eso sí.)')],
    'MI-vista': [comentario('pensativa', '(De noche sale vapor de una de las torres. Raro, con la Alhambra cerrada.)')],
    'MI-maleta': [comentario('burlona', '(Pegatinas de medio mundo. Viajar para dibujar la pobreza ajena: qué oficio tan cómodo.)')],
    'MI-reloj': [comentario('neutral', '(El reloj de San Nicolás. Este, por lo menos, no esconde nada.)')],
    'PJ-verja': [comentario('preocupada', '(Cerrada con candado, "por la Exposición". Nadie entra a la Alhambra sin permiso de Doña Remedios.)')],
    'PJ-mano': [comentario('pensativa', '(Una mano tallada en el arco. Cinco dedos abiertos, como si saludara… o como si contara.)')],
    'PJ-llave': [comentario('pensativa', '(Y dentro, una llave. Dicen que el día que la mano alcance la llave, la Alhambra caerá.)')],
    'PJ-mosaico': [comentario('pensativa', '(Estrellas de ocho puntas, como las del plano del maestro. Le faltan baldosas.)')],
    'PJ-mosaico-ok': [comentario('sonriente', '(La mano dorada, entera otra vez. Siete siglos esperando a que alguien la terminara.)')],
    'PJ-tuberias': [comentario('burlona', '(Tuberías clavadas en una muralla de siete siglos. El alcalde llama a esto "modernizar".)')],
    'PL-fuente': [comentario('pensativa', '(Doce leones, como las horas de un reloj. Antes de tocar nada, quiero saber qué esconde ese mosaico a medias de la puerta.)')],
    'PL-tuberias': [comentario('preocupada', '(Hasta aquí han llegado las tuberías del alcalde. Los arcos están llenos de remiendos de cobre.)')],
    'PL-reloj': [comentario('neutral', '(Manómetros por todas partes. Ninguno dice nada que yo no sepa ya: la presión está demasiado alta.)')],
    'TV-llegada': [comentario('sorprendida', '(La torre del vapor… Desde el Mirador parecía una chimenea. De cerca no hay ni una caldera.)')],
    'TV-tuberia': [comentario('pensativa', '(Esta tubería es antigua, mucho más que las del alcalde. Y el vapor no viene de arriba: sube desde debajo de la colina.)')],
    'TV-espejo': [
      comentario('sorprendida', '(Un espejo de bronce enorme, con aletas que mueve el vapor. ¡Por eso parpadea! Los destellos no los hace nadie…)'),
      comentario('preocupada', '(Algo bajo la colina está llamando. Cada noche a la misma hora, como quien pide ayuda y nadie le contesta.)'),
    ],
    'TV-campana': [comentario('pensativa', '(La campana de la Vela. Rosario dijo que dio las diez justo cuando se apagó la primera farola.)')],
    'TV-vista': [comentario('preocupada', '(Media Granada a oscuras. Seguro que en los palacios ya han encendido velas… y en el Albaicín, a tientas, como siempre.)')],
    'TV-relieve': [comentario('pensativa', '(Un león, una mano abierta… y un solo dedo, tallado aparte. Cinco y uno. Esto lo talló alguien que quería que se entendiera.)')],
    'TU-caldera': [comentario('preocupada', '(Una caldera ardiendo bajo la Alhambra. Y alguien tiene que alimentarla día y noche.)')],
    'TU-acequia': [comentario('pensativa', '(Una acequia nazarí, todavía con agua. Las tuberías del alcalde le chupan la mitad.)')],
    'TU-lateral': [comentario('neutral', '(Un pasillo que se pierde en la oscuridad. Sin farolillo de sobra, mejor no.)')],
    'TU-vapor': [comentario('preocupada', '(Una pared de vapor. Por ahí no se pasa sin ajustar la presión.)')],
    'SC-corazon': [comentario('sorprendida', '(Late. De verdad late. Y esas abrazaderas lo aprietan como un cinturón demasiado estrecho.)')],
    'SC-calderas': [comentario('burlona', '(Calderas enganchadas a una maravilla nazarí. Como poner una chimenea a un violín.)')],
  };

  // Torre de la Vela, "Repaso": al volver a subir sale uno al azar.
  const repasoTorre = [
    comentario('neutral', '(El espejo está quieto. Ya hablará a las once y cuarto.)'),
    comentario('pensativa', '(Desde aquí arriba la ciudad parece de juguete. Un juguete al que le están quitando la cuerda.)'),
  ];

  // Zona pulsable: rectángulo [izquierda, arriba, ancho, alto] y lo que hace (comentario y/o recoger).
  const zona = (id, nombre, [x, y, ancho, alto], extra = {}) => ({ id, nombre, x, y, ancho, alto, ...extra });
  // Figura o grupo: centro, línea de los pies, alto y ancho de lo que se pulsa.
  const figura = (id, nombre, x, pies, alto, ancho, si) =>
    ({ id, nombre, imagen: `assets/figuras/${id}.webp`, x, pies, alto, ancho, si });
  const salida = (lado, destino, si) => ({ lado, destino, si });
  // Engranaje de ayuda escondido: desaparece al recogerlo.
  const engranaje = (numero, [x, y]) => zona('engranaje', 'Engranaje de latón', [x, y, 56, 56], {
    recoge: { engranaje: numero }, imagen: 'assets/objetos/engranaje.webp', anchoImagen: 26,
    si: { sin: { engranajes: [numero] } } });

  const escenas = {
    'plaza-nueva': {
      // Solo en partida nueva, tras la introducción (o al continuarla si aún no se han oído).
      trasIntroduccion: [
        { quien: 'candela', expresion: 'Decidida',
          texto: '(Granada a oscuras y el maestro sin aparecer. Si nadie va a buscar la verdad, la buscaré yo.)' },
        { quien: 'candela', expresion: 'Burlona', brillaCuaderno: true,
          texto: '(Armada con mi cuaderno y mi buen ojo. Todo lo que descubra irá ahí.)' },
      ],
      fondos: [{ imagen: 'assets/fondos/plaza-nueva-farola.webp', si: { con: { puzles: [1] } } }],
      salidas: [salida('izquierda', 'puerta-justicia'), salida('derecha', 'carrera-darro')],
      figuras: [
        figura('leandro', 'Don Leandro', 945, 468, 170, 100, ACTO_1),
        // Pies abajo del todo para que la placa de salida izquierda no le tape la cara.
        figura('rosario', 'Rosario', 224, 692, 340, 150),
        figura('matias', 'Matías', 1192, 692, 320, 150),
      ],
      // Grupo delante de la tarima: se va con Leandro.
      gentio: { id: 'gentio', nombre: 'Gentío', imagen: 'assets/objetos/gentio.webp', x: 880, pies: 590, alto: 146, ancho: 220, si: ACTO_1 },
      zonas: [
        // Sin la explicación de Matías solo hay comentario; con ella, la farola abre el puzle 1.
        zona('farola', 'Farola apagada', [1070, 60, 78, 630], { comentario: 'PN-farola', si: { sin: { puzles: [1], conversaciones: ['matias-1b'] } } }),
        zona('farola', 'Farola apagada', [1070, 60, 78, 630], { puzle: 1, si: { con: { conversaciones: ['matias-1b'] }, sin: { puzles: [1] } } }),
        zona('farola', 'Farola encendida', [1070, 60, 78, 630], { comentario: 'PN-farola-ok', si: { con: { puzles: [1] } } }),
        zona('cartel', 'Cartel de «Se busca»', [372, 414, 96, 76], {
          comentario: 'PN-cartel', recoge: { objeto: 'cartel-se-busca' }, imagen: 'assets/objetos/cartel-se-busca.webp', anchoImagen: 46,
          si: { actos: [1], sin: { objetos: ['cartel-se-busca'] } } }),
        zona('tablon', 'Tablón de anuncios', [372, 414, 96, 132], { comentario: 'PN-tablon', si: { actos: [1], con: { objetos: ['cartel-se-busca'] } } }),
        zona('tablon', 'Tablón de anuncios', [372, 414, 96, 132], { comentario: 'PN-tablon', si: DESDE_ACTO_2 }),
        zona('fuente', 'Fuente', [482, 300, 322, 276], { comentario: 'PN-fuente' }),
        zona('reloj', 'Reloj del palacio', [494, 128, 56, 56], { comentario: 'PN-reloj' }),
        zona('tarima', 'Tarima vacía', [796, 328, 276, 178], { comentario: 'PN-tarima', si: DESDE_ACTO_2 }),
        zona('engranaje', 'Engranaje de latón', [496, 486, 56, 56], {
          comentario: 'PN-engranaje', recoge: { engranaje: 1 }, imagen: 'assets/objetos/engranaje.webp', anchoImagen: 30,
          si: { sin: { engranajes: [1] } } }),
      ],
    },
    'carrera-darro': {
      salidas: [salida('izquierda', 'plaza-nueva'), salida('derecha', 'taller-aurelio')],
      zonas: [
        zona('farola', 'Farola con la portezuela abierta', [1070, 60, 90, 630], { comentario: 'CD-farola' }),
        zona('farolas', 'Farola encendida de la calle', [402, 336, 48, 116], { comentario: 'CD-farolas' }),
        zona('farolas-pared', 'Farol encendido de la pared', [232, 310, 52, 52], { comentario: 'CD-farolas' }),
        zona('rio', 'Puente y río', [450, 388, 330, 142], { comentario: 'CD-rio' }),
        zona('llave-inglesa', 'Llave inglesa de Aurelio', [972, 636, 96, 80], {
          comentario: 'CD-llave', recoge: { objeto: 'llave-inglesa' }, imagen: 'assets/objetos/llave-inglesa.webp', anchoImagen: 72,
          si: { sin: { objetos: ['llave-inglesa'] } } }),
        engranaje(2, [905, 578]),
      ],
    },
    'taller-aurelio': {
      fondos: [{ imagen: 'assets/fondos/taller-cajon.webp', si: { con: { puzles: [3] } } }],
      salidas: [salida('izquierda', 'carrera-darro'), salida('derecha', 'mirador-san-nicolas')],
      figuras: [figura('quique', 'Quique', 1125, 610, 220, 110)],
      zonas: [
        // Resuelto el puzle 2, el plano ya no tiene nada más.
        zona('plano', 'Plano de la mesa', [536, 444, 264, 66], { puzle: 2, si: { sin: { puzles: [2] } } }),
        // El reloj abre el puzle 3 con la lente y el diario enseñado a Quique; si falta algo, solo comentario.
        zona('reloj', 'Reloj de pared', [66, 88, 118, 240], { comentario: 'TA-reloj',
          si: { sin: { puzles: [3] }, alguna: [{ sin: { objetos: ['lente'] } }, { sin: { conversaciones: ['quique-2'] } }] } }),
        zona('reloj', 'Reloj de pared', [66, 88, 118, 240], { puzle: 3,
          si: { con: { objetos: ['lente'], conversaciones: ['quique-2'] }, sin: { puzles: [3] } } }),
        zona('reloj', 'Reloj de pared', [66, 88, 118, 240], { comentario: 'TA-cajon', si: { con: { puzles: [3] } } }),
        zona('ventana', 'Ventana', [630, 196, 270, 220], { comentario: 'TA-ventana' }),
        zona('torno', 'Torno', [48, 394, 205, 100], { comentario: 'TA-torno' }),
        zona('diario', 'Diario de Aurelio', [462, 472, 72, 56], {
          comentario: 'TA-diario', recoge: { objeto: 'diario-aurelio' }, imagen: 'assets/objetos/diario-aurelio.webp', anchoImagen: 54,
          si: { sin: { objetos: ['diario-aurelio'] } } }),
        engranaje(3, [415, 180]),
      ],
    },
    'mirador-san-nicolas': {
      salidas: [salida('izquierda', 'taller-aurelio')],
      figuras: [figura('whitfield', 'Mr. Whitfield', 860, 664, 340, 130)],
      zonas: [
        // Tras el favor de Whitfield el telescopio abre el puzle 4; antes y después, solo comentario.
        zona('telescopio', 'Telescopio', [933, 386, 132, 280], { comentario: 'MI-telescopio',
          si: { sin: { puzles: [4], conversaciones: ['whitfield-favor'] } } }),
        zona('telescopio', 'Telescopio', [933, 386, 132, 280], { puzle: 4,
          si: { con: { conversaciones: ['whitfield-favor'] }, sin: { puzles: [4] } } }),
        zona('telescopio', 'Telescopio', [933, 386, 132, 280], { comentario: 'MI-telescopio-ok',
          si: { con: { puzles: [4] } } }),
        zona('caballete', 'Caballete', [1070, 428, 70, 140], { comentario: 'MI-caballete' }),
        zona('vista', 'Vista de la Alhambra', [640, 260, 430, 126], { comentario: 'MI-vista' }),
        zona('maleta', 'Maleta', [1076, 598, 106, 92], { comentario: 'MI-maleta' }),
        zona('reloj', 'Reloj de la iglesia', [374, 196, 52, 52], { comentario: 'MI-reloj' }),
        engranaje(4, [1200, 646]),
      ],
    },
    'puerta-justicia': {
      fondos: [
        { imagen: 'assets/fondos/puerta-justicia-mosaico.webp', si: { con: { puzles: [6] } } },
        { imagen: 'assets/fondos/puerta-justicia-abierta.webp', si: DESDE_ACTO_2 },
      ],
      salidas: [salida('derecha', 'plaza-nueva'), salida('izquierda', 'torre-vela', DESDE_ACTO_2),
        salida('centro', 'patio-leones', DESDE_ACTO_2)],
      figuras: [figura('remedios', 'Doña Remedios', 415, 590, 221, 85)],
      zonas: [
        zona('verja', 'Verja cerrada', [558, 400, 164, 158], { comentario: 'PJ-verja', si: ACTO_1 }),
        zona('mano', 'Mano del arco', [612, 204, 56, 56], { comentario: 'PJ-mano' }),
        zona('llave', 'Llave del arco', [604, 288, 72, 48], { comentario: 'PJ-llave' }),
        // Haberlo mirado permite preguntar a Whitfield por él. En el Acto II abre además el puzle 6.
        zona('mosaico', 'Mosaico', [903, 340, 146, 146], {
          comentario: 'PJ-mosaico', recoge: { visto: 'mosaico-visto' }, si: { ...ACTO_1, sin: { puzles: [6] } } }),
        zona('mosaico', 'Mosaico', [903, 340, 146, 146], {
          puzle: 6, recoge: { visto: 'mosaico-visto' }, si: { ...DESDE_ACTO_2, sin: { puzles: [6] } } }),
        // Resuelto, el mosaico entero queda puesto sobre su sitio del muro.
        zona('mosaico', 'Mosaico', [903, 340, 146, 146], { comentario: 'PJ-mosaico-ok',
          imagen: 'assets/puzles/p6-mosaico.webp', si: { con: { puzles: [6] } } }),
        zona('tuberias-izquierda', 'Manómetros y tuberías del muro', [238, 284, 100, 214], { comentario: 'PJ-tuberias' }),
        zona('tuberias-derecha', 'Manómetros y tuberías de la puerta', [770, 278, 84, 96], { comentario: 'PJ-tuberias' }),
        engranaje(5, [296, 514]),
      ],
    },
    'patio-leones': {
      fondos: [{ imagen: 'assets/fondos/patio-leones-escalera.webp', si: { con: { puzles: [7] } } }],
      salidas: [salida('izquierda', 'puerta-justicia'), salida('centro', 'tuneles', { con: { puzles: [7] } })],
      zonas: [
        // La fuente pide el mosaico hecho (puzle 6); resuelto el 7, ya es la boca de la escalera.
        zona('fuente', 'Fuente', [467, 433, 346, 162], { comentario: 'PL-fuente', si: { sin: { puzles: [6] } } }),
        zona('fuente', 'Fuente', [467, 433, 346, 162], { puzle: 7, si: { con: { puzles: [6] }, sin: { puzles: [7] } } }),
        zona('tuberias-izquierda', 'Tuberías de los arcos', [144, 156, 124, 90], { comentario: 'PL-tuberias' }),
        zona('tuberias-derecha', 'Tuberías de los arcos', [1010, 156, 124, 90], { comentario: 'PL-tuberias' }),
        zona('manometro-izquierdo', 'Relojes y manómetros de las columnas', [124, 236, 56, 56], { comentario: 'PL-reloj' }),
        zona('manometro-derecho', 'Relojes y manómetros de las columnas', [1220, 344, 56, 56], { comentario: 'PL-reloj' }),
      ],
    },
    'torre-vela': {
      // Pensamientos al subir: el primero la primera vez y, al volver, uno de los de repaso.
      alLlegar: 'TV-llegada',
      alVolver: repasoTorre,
      salidas: [salida('derecha', 'puerta-justicia')],
      zonas: [
        zona('campana', 'Campana', [198, 250, 86, 144], { comentario: 'TV-campana' }),
        zona('espejo', 'Espejo', [464, 240, 356, 258], { comentario: 'TV-espejo' }),
        zona('tuberia', 'Tubería de vapor', [668, 502, 172, 112], { comentario: 'TV-tuberia' }),
        zona('vista', 'Vista de la ciudad', [830, 340, 116, 62], { comentario: 'TV-vista' }),
        zona('relieve', 'Relieve', [1018, 256, 210, 192], { comentario: 'TV-relieve', recoge: { pista: 'relieve-vela' } }),
        engranaje(6, [230, 424]),
      ],
    },
    'tuneles': {
      fondos: [{ imagen: 'assets/fondos/tuneles-abiertos.webp', si: { con: { puzles: [8] } } }],
      salidas: [salida('izquierda', 'patio-leones'), salida('centro', 'sala-corazon', { con: { puzles: [8] } })],
      // Junto a la caldera, sin tapar el panel de válvulas.
      figuras: [figura('joaquin', 'Joaquín', 950, 660, 320, 120, { actos: [3] })],
      zonas: [
        // Empieza pasada la placa de salida izquierda, que llega hasta x 261.
        zona('valvulas', 'Panel de válvulas', [266, 273, 170, 218], { puzle: 8, si: { sin: { puzles: [8] } } }),
        zona('caldera', 'Caldera y carbón', [1010, 330, 236, 336], { comentario: 'TU-caldera' }),
        zona('acequia', 'Acequia', [360, 540, 240, 120], { comentario: 'TU-acequia' }),
        zona('lateral', 'Pasillo lateral', [500, 260, 100, 230], { comentario: 'TU-lateral' }),
        zona('vapor', 'Vapor del fondo', [750, 310, 136, 170], { comentario: 'TU-vapor', si: { sin: { puzles: [8] } } }),
        engranaje(7, [236, 648]),
      ],
    },
    'sala-corazon': {
      salidas: [salida('izquierda', 'tuneles')],
      figuras: [figura('aurelio', 'Aurelio', 640, 690, 330, 130, { actos: [3] })],
      zonas: [
        // Antes de ganar la acusación, un comentario; después abre el puzle 9 hasta resolverlo.
        zona('corazon', 'El Corazón', [470, 160, 340, 190],
          { comentario: 'SC-corazon', si: { sin: { conversaciones: ['acusacion-ganada'] } } }),
        zona('corazon', 'El Corazón', [470, 160, 340, 190],
          { puzle: 9, si: { con: { conversaciones: ['acusacion-ganada'] }, sin: { puzles: [9] } } }),
        zona('caldera-izquierda', 'Calderas', [346, 400, 88, 190], { comentario: 'SC-calderas' }),
        zona('caldera-derecha', 'Calderas', [846, 400, 88, 180], { comentario: 'SC-calderas' }),
      ],
    },
  };

  Juego.datos.escenas = escenas;
  Juego.datos.comentarios = comentarios;

  if (typeof module !== 'undefined') module.exports = { escenas, comentarios };
}
