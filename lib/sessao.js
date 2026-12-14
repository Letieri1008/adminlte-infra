// Sessão por cookie assinado (HMAC-SHA256). Não guarda a senha nem usa banco:
// o cookie carrega só login, nome e validade, e é rejeitado se alterado.
// Usa a Web Crypto API para funcionar tanto no proxy quanto nas rotas e páginas.

export const COOKIE_SESSAO = 'sessao_epe';

// Duração da sessão, em segundos (8 horas, uma jornada de trabalho).
export const DURACAO_SESSAO_S = 8 * 60 * 60;

const codificador = new TextEncoder();

function segredo() {
  const valor = process.env.SESSION_SECRET;
  if (!valor || valor.length < 32) {
    throw new Error('SESSION_SECRET ausente ou curto demais (mínimo de 32 caracteres). Veja o .env.example.');
  }
  return valor;
}

function paraBase64Url(bytes) {
  let texto = '';
  for (const byte of bytes) texto += String.fromCharCode(byte);
  return btoa(texto).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deBase64Url(texto) {
  const normal = texto.replace(/-/g, '+').replace(/_/g, '/');
  const bruto = atob(normal.padEnd(Math.ceil(normal.length / 4) * 4, '='));
  return Uint8Array.from(bruto, (c) => c.charCodeAt(0));
}

async function chaveHmac() {
  return crypto.subtle.importKey('raw', codificador.encode(segredo()), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify'
  ]);
}

// Gera o valor do cookie para o usuário informado.
export async function criarToken({ login, nome, departamento }) {
  const agora = Math.floor(Date.now() / 1000);
  const carga = paraBase64Url(
    codificador.encode(JSON.stringify({ login, nome, departamento, iat: agora, exp: agora + DURACAO_SESSAO_S }))
  );
  const assinatura = await crypto.subtle.sign('HMAC', await chaveHmac(), codificador.encode(carga));
  return `${carga}.${paraBase64Url(new Uint8Array(assinatura))}`;
}

// Devolve { login, nome, departamento } se o token for válido e não expirou; senão, null.
export async function verificarToken(token) {
  if (typeof token !== 'string') return null;
  const [carga, assinatura, sobra] = token.split('.');
  if (!carga || !assinatura || sobra !== undefined) return null;

  try {
    // crypto.subtle.verify compara em tempo constante.
    const assinaturaValida = await crypto.subtle.verify(
      'HMAC',
      await chaveHmac(),
      deBase64Url(assinatura),
      codificador.encode(carga)
    );
    if (!assinaturaValida) return null;

    const dados = JSON.parse(new TextDecoder().decode(deBase64Url(carga)));
    if (typeof dados.login !== 'string' || typeof dados.exp !== 'number') return null;
    if (dados.exp <= Math.floor(Date.now() / 1000)) return null;

    return { login: dados.login, nome: dados.nome ?? dados.login, departamento: dados.departamento ?? '' };
  } catch {
    return null;
  }
}

// Aceita só caminhos internos do painel; evita redirecionar para outro site depois do login.
export function caminhoInternoSeguro(valor, padrao = '/cadastro-usuarios') {
  if (typeof valor !== 'string') return padrao;
  if (!valor.startsWith('/') || valor.startsWith('//') || valor.includes('\\')) return padrao;
  if (valor.startsWith('/login') || valor.startsWith('/api/')) return padrao;
  return valor;
}
