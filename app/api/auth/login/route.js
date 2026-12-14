import { cookies } from 'next/headers';
import { autenticarNoAd, FalhaDeAutenticacao, FORMATO_LOGIN } from '../../../../lib/auth-ad.js';
import { usuarioPodeAcessar } from '../../../../lib/autorizacao.js';
import { limparFalhas, registrarFalha, segundosBloqueado } from '../../../../lib/limite-tentativas.js';
import { origemConfiavel } from '../../../../lib/origem.js';
import { COOKIE_SESSAO, criarToken } from '../../../../lib/sessao.js';

export const dynamic = 'force-dynamic';

const respostaErro = (erro, status, extra = {}) => Response.json({ erro }, { status, ...extra });

// IP informado por um proxy reverso. Sem proxy não há como saber o IP aqui, e nesse caso
// o limite vale só por login (um balde "desconhecido" bloquearia todos juntos).
function enderecoDoCliente(request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() || null;
}

// POST { login, senha }: valida no AD, confere a permissão e abre a sessão.
export async function POST(request) {
  if (!origemConfiavel(request)) return respostaErro('Origem não permitida.', 403);

  const corpo = await request.json().catch(() => null);
  const login = typeof corpo?.login === 'string' ? corpo.login.trim() : '';
  const senha = typeof corpo?.senha === 'string' ? corpo.senha : '';

  if (!FORMATO_LOGIN.test(login) || senha.length === 0) {
    return respostaErro('Informe o login e a senha.', 400);
  }

  const ip = enderecoDoCliente(request);
  const chaves = [`login:${login.toLowerCase()}`, ...(ip ? [`ip:${ip}`] : [])];
  const espera = segundosBloqueado(chaves);
  if (espera > 0) {
    return respostaErro(`Muitas tentativas. Tente novamente em ${Math.ceil(espera / 60)} minuto(s).`, 429, {
      headers: { 'Retry-After': String(espera) }
    });
  }

  let usuario;
  try {
    usuario = await autenticarNoAd(login, senha);
  } catch (erro) {
    if (erro instanceof FalhaDeAutenticacao && erro.motivo === 'credenciais') {
      registrarFalha(chaves);
      return respostaErro('Login ou senha inválidos.', 401);
    }
    return respostaErro('Não foi possível validar o login agora. Tente novamente em instantes.', 503);
  }

  if (!(await usuarioPodeAcessar(usuario))) {
    return respostaErro('Seu usuário não tem permissão para acessar este painel.', 403);
  }

  limparFalhas(chaves);

  const seguro = process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : new URL(request.url).protocol === 'https:';

  // Cookie de sessão: sem "maxAge", o navegador não o grava em disco e o descarta ao fechar.
  // A validade de 8 horas continua valendo dentro do próprio token.
  (await cookies()).set(COOKIE_SESSAO, await criarToken(usuario), {
    httpOnly: true,
    secure: seguro,
    sameSite: 'strict',
    path: '/'
  });

  return Response.json({ ok: true });
}
