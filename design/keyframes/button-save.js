// =====================================================================
// BOTÃO COM RESPOSTA (Salvar)
// - Ao passar o mouse: o botão sobe 2px e ganha sombra.
// - Ao clicar: o botão é levemente "pressionado" (diminui e volta).
// =====================================================================

// Elevação ao passar o mouse.
export const botaoHover = {
  keyframes: [
    { transform: 'translateY(0)', boxShadow: '0 0 0 rgba(13, 110, 253, 0)' },
    { transform: 'translateY(-2px)', boxShadow: '0 6px 14px rgba(13, 110, 253, 0.3)' }
  ],
  options: { duration: 180, easing: 'ease-out', fill: 'both' }
};

// Compressão rápida ao clicar. "composite: add" soma o efeito à elevação do hover.
export const botaoClique = {
  keyframes: [
    { transform: 'scale(1)' },
    { transform: 'scale(0.96)' },
    { transform: 'scale(1)' }
  ],
  options: { duration: 160, easing: 'ease-out', composite: 'add' }
};

// Liga as animações ao botão. Retorna uma função que remove tudo.
export function aplicarBotaoSalvar(botao) {
  // Respeita a configuração do sistema de reduzir movimentos.
  if (!botao || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return undefined;
  }

  // Cria a animação de hover parada; ela será tocada para frente ou para trás.
  const hover = botao.animate(botaoHover.keyframes, botaoHover.options);
  hover.pause();

  const entrar = () => {
    hover.playbackRate = 1;
    hover.play();
  };
  const sair = () => {
    hover.playbackRate = -1;
    hover.play();
  };
  const clicar = () => botao.animate(botaoClique.keyframes, botaoClique.options);

  botao.addEventListener('mouseenter', entrar);
  botao.addEventListener('mouseleave', sair);
  botao.addEventListener('pointerdown', clicar);

  return () => {
    botao.removeEventListener('mouseenter', entrar);
    botao.removeEventListener('mouseleave', sair);
    botao.removeEventListener('pointerdown', clicar);
    hover.cancel();
  };
}
