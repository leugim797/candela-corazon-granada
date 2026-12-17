// Reproduce la música con fundidos y las sintonías de una en una. Qué toca lo decide js/logica/musica.js.
// Desde la consola: Juego.sonido.estado()
{
  const { PISTAS, SINTONIAS, fundidoEntre, encolar } = Juego.musica;
  const PASO = 50; // milisegundos entre ajustes de volumen
  const COLA_S06 = 4; // segundos finales de S06 en los que ya entra la música
  const canales = new Map(); // lo que suena o se está apagando
  let pista = null;
  let nivel = 1;
  let volumenMusica = 0;
  let volumenEfectos = 0;
  let desbloqueado = false; // el navegador solo deja sonar tras el primer clic
  let actual = null; // la sintonía que está sonando
  let pendientes = [];
  let reloj = null;

  const crearAudio = src => Object.assign(document.createElement('audio'), { src });

  // Las sintonías apartan la música: las cortas la bajan y S06 la sustituye hasta su final.
  function factorSintonia() {
    if (!actual) return 1;
    if (actual.id !== 's06') return 0.25;
    return actual.saliendo ? 1 : 0;
  }

  function aplicarVolumen(canal) {
    canal.audio.volume = canal.volumen * (canal.efecto ? volumenEfectos : volumenMusica) / 100;
  }

  function arrancarCanal(canal) {
    if (!desbloqueado || canal.sonando) return;
    canal.sonando = true;
    canal.audio.play().catch(() => { canal.sonando = false; });
  }

  function paso() {
    reloj = null;
    for (const [id, canal] of canales) {
      if (!canal.sonando) continue;
      const falta = canal.objetivo - canal.volumen;
      canal.volumen = Math.abs(falta) <= canal.velocidad + 0.001 ? canal.objetivo
        : canal.volumen + Math.sign(falta) * canal.velocidad;
      aplicarVolumen(canal);
      // Apagada del todo se pausa: al volver sigue por donde iba.
      if (canal.volumen === 0 && canal.objetivo === 0) {
        canal.audio.pause();
        canal.sonando = false;
        if (canal.efecto) canales.delete(id);
      }
    }
    programar();
  }

  function programar() {
    const enMarcha = [...canales.values()].some(canal => canal.sonando && canal.volumen !== canal.objetivo);
    if (!reloj && enMarcha) reloj = setTimeout(paso, PASO);
  }

  // Lleva cada canal a su volumen en los segundos dados.
  function ajustar(segundos) {
    if (pista && !canales.has(pista)) {
      const audio = Object.assign(crearAudio(PISTAS[pista]), { loop: true });
      canales.set(pista, { audio, volumen: 0, objetivo: 0, velocidad: 0, sonando: false });
    }
    for (const [id, canal] of canales) {
      const objetivo = id === pista ? nivel * factorSintonia() : 0;
      if (objetivo !== canal.objetivo) {
        canal.objetivo = objetivo;
        canal.velocidad = Math.abs(objetivo - canal.volumen) / (segundos * 1000 / PASO);
      }
      if (id === pista) arrancarCanal(canal);
      // Lo que no llegó a sonar no tiene nada que fundir.
      else if (!canal.sonando) canal.volumen = 0;
      aplicarVolumen(canal);
    }
    programar();
  }

  function siguiente() {
    if (actual || !pendientes.length) return;
    const id = pendientes.shift();
    const audio = crearAudio(SINTONIAS[id]);
    actual = { id, audio, pista, saliendo: false };
    audio.volume = volumenEfectos / 100;
    audio.addEventListener('ended', () => terminar(audio));
    audio.addEventListener('error', () => terminar(audio));
    if (id === 's06') audio.addEventListener('timeupdate', () => fundirConActo(audio));
    audio.play().catch(() => terminar(audio));
    ajustar(0.3);
  }

  function terminar(audio) {
    if (actual?.audio !== audio) return;
    actual = null;
    if (pendientes.length) siguiente();
    else ajustar(0.8);
  }

  // S06 es larga: en sus últimos segundos se apaga mientras entra la música.
  function fundirConActo(audio) {
    const resto = audio.duration - audio.currentTime;
    if (actual?.audio !== audio || !(resto <= COLA_S06)) return;
    audio.volume = Math.max(0, resto / COLA_S06) * volumenEfectos / 100;
    if (actual.saliendo) return;
    actual.saliendo = true;
    ajustar(COLA_S06);
  }

  // Corta la sintonía en curso con un fundido corto.
  function soltar() {
    const { audio } = actual;
    canales.set(audio, { audio, volumen: 1, objetivo: 0, velocidad: PASO / 800, sonando: true, efecto: true });
    actual = null;
  }

  function poner(toca, opciones) {
    const cambia = toca.pista !== pista;
    const segundos = cambia ? fundidoEntre(pista, toca.pista) : 0.4;
    ({ pista, nivel } = toca);
    ({ volumenMusica, volumenEfectos } = opciones);
    if (actual && !actual.saliendo) actual.audio.volume = volumenEfectos / 100;
    // En el menú y en las escenas narradas no queda ninguna sintonía de la partida.
    if (!volumenEfectos || !pista || pista === 'm01') {
      pendientes = [];
      if (actual) soltar();
    } else if (cambia && actual?.id === 's06' && actual.pista !== pista) soltar();
    siguiente();
    ajustar(segundos);
  }

  function sintonia(id) {
    if (!desbloqueado || !volumenEfectos || !pista || pista === 'm01') return;
    pendientes = encolar(pendientes, id);
    if (actual?.id === 's06' && id !== 's06') soltar();
    siguiente();
  }

  function desbloquear() {
    desbloqueado = true;
    if (canales.has(pista)) arrancarCanal(canales.get(pista));
    programar();
  }

  // Para las pruebas en el navegador: qué suena ahora mismo.
  function estado() {
    const canal = canales.get(pista);
    return {
      pista, nivel, desbloqueado,
      sonando: Boolean(canal?.sonando),
      volumen: canal ? Number(canal.audio.volume.toFixed(2)) : 0,
      sintonia: actual?.id ?? null,
      pendientes: [...pendientes],
    };
  }

  document.addEventListener('pointerdown', desbloquear);
  document.addEventListener('keydown', desbloquear);

  Juego.sonido = { poner, sintonia, estado };
}
