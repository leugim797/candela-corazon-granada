// Vídeos del juego: introducción, final del Acto II y finales.
// Clic salta al plano siguiente; se puede saltar entero.
{
  const porId = id => document.getElementById(id);
  const video = porId('videoIntro');
  // Margen para que el redondeo de currentTime no deje el clic atascado en el mismo corte.
  const MARGEN = 0.1;
  let escena = null;
  let conSubtitulos = true;
  let enMarcha = false;
  let alTerminar = null;

  function mostrarSubtitulo() {
    const { narrador = '' } = escena.planos.findLast(cada => cada.desde <= video.currentTime + MARGEN);
    const subtitulo = porId('subtituloIntro');
    // Sin frase no queda la banda vacía.
    subtitulo.hidden = !conSubtitulos || !narrador;
    // Solo al cambiar, para que el lector de pantalla no repita la frase.
    if (subtitulo.textContent !== narrador) subtitulo.textContent = narrador;
  }

  // Puede llegar varias veces (saltar, fin, error): solo la primera sigue con el juego.
  function terminar() {
    if (!enMarcha) return;
    enMarcha = false;
    video.pause();
    alTerminar();
  }

  function avanzar() {
    const siguiente = escena.planos.find(cada => cada.desde > video.currentTime + MARGEN);
    if (siguiente) video.currentTime = siguiente.desde;
    else terminar();
  }

  // `volumen` es el de la música en las opciones, de 0 a 100.
  function empezar({ datos = Juego.datos.intro, subtitulos, volumen, terminado }) {
    escena = datos;
    enMarcha = true;
    conSubtitulos = subtitulos;
    alTerminar = terminado;
    video.src = escena.video;
    video.volume = volumen / 100;
    mostrarSubtitulo();
    // Si el navegador no puede reproducirlo (Chromium sin H.264), se salta y se sigue.
    video.play().catch(terminar);
  }

  video.addEventListener('timeupdate', mostrarSubtitulo);
  video.addEventListener('ended', terminar);
  video.addEventListener('error', terminar);
  porId('botonAvanzarIntro').addEventListener('click', avanzar);
  porId('botonSaltarIntro').addEventListener('click', terminar);

  Juego.intro = { empezar };
}
