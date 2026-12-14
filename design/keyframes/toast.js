// =====================================================================
// TOAST DE RESULTADO
// O aviso entra deslizando pela direita e, ao fechar, sai pelo mesmo lado.
// =====================================================================

// Entrada: vem da direita e aparece.
export const toastEntrada = {
  keyframes: [
    { opacity: 0, transform: 'translateX(24px)' },
    { opacity: 1, transform: 'translateX(0)' }
  ],
  options: { duration: 260, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' }
};

// Saída: volta para a direita e desaparece.
export const toastSaida = {
  keyframes: [
    { opacity: 1, transform: 'translateX(0)' },
    { opacity: 0, transform: 'translateX(24px)' }
  ],
  options: { duration: 200, easing: 'ease-in', fill: 'forwards' }
};

function reduzirMovimento() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Mostra o toast. Retorna uma função que cancela a animação.
export function animarEntradaToast(toast) {
  if (!toast) return undefined;

  if (reduzirMovimento()) {
    toast.style.opacity = '1';
    return undefined;
  }

  const animacao = toast.animate(toastEntrada.keyframes, toastEntrada.options);
  return () => animacao.cancel();
}

// Esconde o toast. Retorna uma Promise que termina quando a animação acaba.
export function animarSaidaToast(toast) {
  if (!toast || reduzirMovimento()) return Promise.resolve();

  return toast.animate(toastSaida.keyframes, toastSaida.options).finished.catch(() => {});
}
