// Interfaz: ajusta el lienzo de 1280×720 a la ventana.
// La fórmula de css/base.css hace lo mismo, pero algunos navegadores la calculan mal: aquí sale siempre positiva.
{
  const raiz = document.documentElement;

  function ajustarLienzo() {
    const escala = Math.min(raiz.clientWidth / 1280, raiz.clientHeight / 720);
    if (escala > 0) raiz.style.setProperty('--escala', escala);
  }

  window.addEventListener('resize', ajustarLienzo);
  ajustarLienzo();
}
