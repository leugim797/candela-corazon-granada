// Vídeos del juego: introducción, leones y los dos finales. Frases copiadas de GUION-VIDEOS.md
// (las comprueba comprobar-guion.js).
// AJUSTAR TIEMPOS AQUÍ: el primer número de cada línea es el segundo del vídeo en el que empieza el plano y entra
// su subtítulo; dura hasta el de la línea siguiente (el último, hasta el final).
{
  globalThis.Juego ??= {};
  Juego.datos ??= {};

  const plano = (desde, narrador) => ({ desde, narrador });

  Juego.datos.intro = {
    video: 'assets/video/introduccion.mp4',
    planos: [
      plano(0, 'Granada. Una ciudad que nunca duerme, porque el vapor nunca descansa.'),
      plano(7, 'Sus fuentes cantan con engranajes, sus farolas se encienden solas y sus tranvías suben al Albaicín sin caballos.'),
      plano(14, 'Su alcalde, Don Leandro, prepara la Gran Exposición de Inventos. "La ciudad más moderna de España", promete.'),
      plano(23.2, 'Aunque nadie pregunta quién alimenta las calderas… ni a qué precio.'),
      plano(28.6, 'Hasta que una noche, una a una, las luces de Granada empezaron a apagarse.'),
      plano(36.1, 'Y bajo la colina de la Alhambra, algo latió.'),
      plano(45.4, 'Al amanecer, el taller de Don Aurelio, el ingeniero que mantenía viva la ciudad, estaba vacío.'),
      plano(52, 'Todos le culpan. Todos… menos su aprendiza.'),
      plano(59.2, 'Candela… y el Corazón de Granada.'),
    ],
  };

  // Final del Acto II, al resolver el puzle 7. Sin voz ni subtítulos: los cortes solo sirven para saltar con un clic.
  Juego.datos.escenaLeones = {
    video: 'assets/video/leones.mp4',
    planos: [
      plano(0),
      plano(10.56),
      plano(33.96),
    ],
  };

  // Finales: frases de GUION-VIDEOS.md, "Vídeo 3" y "Vídeo 4", una por plano.
  Juego.datos.finalBueno = {
    video: 'assets/video/final-bueno.mp4',
    planos: [
      plano(0, 'El Corazón de Granada volvió a latir como lo habían soñado sus constructores.'),
      plano(7.72, 'El agua volvió a la colina, y la presión bajó por fin.'),
      plano(15.28, 'Una a una, las luces de Granada se encendieron… esta vez, para quedarse.'),
      plano(23.6, 'El alcalde tuvo su Exposición… aunque no como la había planeado.'),
      plano(31.16, 'Los fogoneros vieron el sol, Rosario regaló castañas… y el sereno, por fin, pagó sus churros.'),
      plano(41.56, 'En cuanto a Candela… dicen que Granada tiene una nueva ingeniera.'),
    ],
  };

  Juego.datos.finalMalo = {
    video: 'assets/video/final-malo.mp4',
    planos: [
      plano(0, 'Nadie creyó a la aprendiza.'),
      plano(10.64, 'Al día siguiente, la caldera subió a toda potencia para la Exposición.'),
      plano(21.12, 'Y el Corazón, cansado de gritar, dejó de latir.'),
      plano(34.6, 'Granada se quedó a oscuras. Pero una pequeña luz seguía encendida… y recordaba.'),
    ],
  };

  if (typeof module !== 'undefined') module.exports = Juego.datos.intro;
}
