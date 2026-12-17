// Sonido de máquina de escribir, sintetizado (sin archivos): un golpe corto de ruido filtrado.
{
  globalThis.Juego ??= {};

  let audio = null;
  let golpe = null;

  // El navegador solo deja sonar tras un clic, así que el contexto se crea en el primer golpe.
  function preparar() {
    audio = new AudioContext();
    golpe = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.03), audio.sampleRate);
    const muestras = golpe.getChannelData(0);
    muestras.forEach((valor, indice) => {
      muestras[indice] = (Math.random() * 2 - 1) * (1 - indice / muestras.length) ** 4;
    });
  }

  // `volumen` es el de efectos (0-100); `tono` distingue a cada personaje.
  function sonar(tono, volumen) {
    if (!volumen) return;
    try {
      if (!audio) preparar();
      if (audio.state === 'suspended') audio.resume();
      const fuente = audio.createBufferSource();
      const filtro = audio.createBiquadFilter();
      const ganancia = audio.createGain();
      fuente.buffer = golpe;
      // Una pizca de variación para que no suene a metralleta.
      fuente.playbackRate.value = 0.92 + Math.random() * 0.16;
      filtro.type = 'bandpass';
      filtro.frequency.value = tono;
      ganancia.gain.value = volumen / 100 * 0.8;
      fuente.connect(filtro).connect(ganancia).connect(audio.destination);
      fuente.start();
    } catch {
      // Sin audio se juega igual.
    }
  }

  Juego.tecleo = { sonar };
}
