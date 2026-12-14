// =====================================================================
// LOADING NO BOTÃO
// Enquanto o cadastro é enviado, o botão pulsa suavemente
// e mantém a mesma largura (o texto muda sem o botão "pular").
// =====================================================================

// Pulso suave de opacidade, repetido até o envio terminar.
export const botaoCarregando = {
  keyframes: [
    { opacity: 1 },
    { opacity: 0.7 },
    { opacity: 1 }
  ],
  options: { duration: 1000, easing: 'ease-in-out', iterations: Infinity }
};

// Inicia o loading no botão. Retorna uma função que encerra o loading.
export function iniciarLoadingBotao(botao) {
  if (!botao) return undefined;

  // Fixa a largura atual para o botão não mudar de tamanho ao trocar o texto.
  botao.style.minWidth = `${botao.offsetWidth}px`;

  // Respeita a configuração do sistema de reduzir movimentos.
  const pulso = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? null
    : botao.animate(botaoCarregando.keyframes, botaoCarregando.options);

  return () => {
    pulso?.cancel();
    botao.style.minWidth = '';
  };
}
