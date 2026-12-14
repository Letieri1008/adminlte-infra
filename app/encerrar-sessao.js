// Encerra a sessão no servidor (apaga o cookie). Usado pelo menu do usuário e pelo item "Sair".
export async function encerrarSessao() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } finally {
    // Recarga completa: descarta qualquer dado da sessão que ficou na memória da página.
    window.location.replace('/login');
  }
}
