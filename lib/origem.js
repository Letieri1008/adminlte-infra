// Aceita só requisições vindas da própria página (bloqueia envio por outro site).
export function origemConfiavel(request) {
  const origem = request.headers.get('origin');
  if (!origem) return true;
  try {
    return new URL(origem).host === request.headers.get('host');
  } catch {
    return false;
  }
}
