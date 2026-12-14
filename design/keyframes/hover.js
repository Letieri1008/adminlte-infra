export const hoverDeslizar = {
  keyframes: [
    { transform: 'translateX(0)' },
    { transform: 'translateX(4px)' }
  ],
  options: {
    duration: 180,
    easing: 'ease-out',
    fill: 'both'
  }
};

// Anima o elemento ao passar o mouse e desfaz a animação ao sair.
// Retorna uma função de limpeza que remove os eventos.

export function aplicarHover(elemento, animacaoHover = hoverDeslizar) {
  if (!elemento || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return undefined;
  }

  const animacao = elemento.animate(animacaoHover.keyframes, animacaoHover.options);
  animacao.pause();

  const entrar = () => {
    animacao.playbackRate = 1;
    animacao.play();
  };
  const sair = () => {
    animacao.playbackRate = -1;
    animacao.play();
  };

  elemento.addEventListener('mouseenter', entrar);
  elemento.addEventListener('mouseleave', sair);

  return () => {
    elemento.removeEventListener('mouseenter', entrar);
    elemento.removeEventListener('mouseleave', sair);
    animacao.cancel();
  };
}
