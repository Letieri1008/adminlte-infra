export const fadeIn = {
  keyframes: [
    { opacity: 0, transform: 'translateY(8px)' },
    { opacity: 1, transform: 'translateY(0)' }
  ],
  options: {
    duration: 400,
    easing: 'ease-out',
    fill: 'forwards'
  }
};

// Retorna uma função de limpeza para cancelar a animação (usada no useEffect).
export function animarFade(elemento, atrasoMs = 0) {
  if (!elemento) return undefined;

  const mostrar = () => {
    elemento.style.opacity = '1';
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    mostrar();
    return undefined;
  }

  const animacao = elemento.animate(fadeIn.keyframes, { ...fadeIn.options, delay: atrasoMs });
  animacao.onfinish = mostrar;

  return () => animacao.cancel();
}
