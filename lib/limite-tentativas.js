import 'server-only';

// Limita tentativas de login erradas para frear adivinhação de senha e evitar que
// a aplicação provoque bloqueio de contas no AD. Fica na memória do processo:
// reiniciar o servidor zera os contadores.
const MAXIMO_FALHAS = 5;
const JANELA_MS = 15 * 60 * 1000;

const falhas = new Map(); // chave -> { quantidade, inicio }

function estadoAtual(chave) {
  const estado = falhas.get(chave);
  if (!estado) return null;
  if (Date.now() - estado.inicio > JANELA_MS) {
    falhas.delete(chave);
    return null;
  }
  return estado;
}

// Segundos restantes de bloqueio para alguma das chaves (0 = liberado).
export function segundosBloqueado(chaves) {
  let maximo = 0;
  for (const chave of chaves) {
    const estado = estadoAtual(chave);
    if (estado && estado.quantidade >= MAXIMO_FALHAS) {
      maximo = Math.max(maximo, Math.ceil((estado.inicio + JANELA_MS - Date.now()) / 1000));
    }
  }
  return maximo;
}

export function registrarFalha(chaves) {
  for (const chave of chaves) {
    const estado = estadoAtual(chave) ?? { quantidade: 0, inicio: Date.now() };
    estado.quantidade += 1;
    falhas.set(chave, estado);
  }
  // Evita crescimento sem limite sob ataque com muitos logins diferentes.
  if (falhas.size > 5000) {
    for (const chave of falhas.keys()) if (!estadoAtual(chave)) falhas.delete(chave);
  }
}

export function limparFalhas(chaves) {
  for (const chave of chaves) falhas.delete(chave);
}
