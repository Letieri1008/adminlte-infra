import { autenticarNoAd, FalhaDeAutenticacao, FORMATO_LOGIN } from '../../../../lib/auth-ad.js';
import { usuarioPodeAcessar } from '../../../../lib/autorizacao.js';
import { ErroExclusao } from '../../../../lib/banco-teste.js';
import { limparFalhas, registrarFalha, segundosBloqueado } from '../../../../lib/limite-tentativas.js';
import { origemConfiavel } from '../../../../lib/origem.js';
import { exigirSessaoNaApi } from '../../../../lib/sessao-servidor.js';
import { excluirUsuario } from '../../../../lib/usuarios.js';

export const dynamic = 'force-dynamic';

const erro = (mensagem, status, extra = {}) => Response.json({ erro: mensagem }, { status, ...extra });

// U (Update): ainda não implementado.
export async function PUT() {
  const { resposta } = await exigirSessaoNaApi();
  if (resposta) return resposta;
  return erro('Edição pela API ainda não implementada.', 501);
}

// D (Delete): exclui o usuário depois que alguém autorizado confirma com login e senha.
// Corpo: { login, senha } do autorizador. A senha é validada no AD e não é guardada.
export async function DELETE(request, { params }) {
  const { resposta, usuario: solicitante } = await exigirSessaoNaApi();
  if (resposta) return resposta;
  if (!origemConfiavel(request)) return erro('Origem não permitida.', 403);

  const { login: loginAlvo } = await params;
  if (!FORMATO_LOGIN.test(loginAlvo)) return erro('Usuário inválido.', 400);
  if (loginAlvo.toLowerCase() === solicitante.login.toLowerCase()) {
    return erro('Você não pode excluir o próprio usuário.', 409);
  }

  const corpo = await request.json().catch(() => null);
  const loginAutorizador = typeof corpo?.login === 'string' ? corpo.login.trim() : '';
  const senha = typeof corpo?.senha === 'string' ? corpo.senha : '';
  if (!FORMATO_LOGIN.test(loginAutorizador) || senha.length === 0) {
    return erro('Informe o login e a senha de quem autoriza a exclusão.', 400);
  }

  // Mesmo limite do login: protege a senha do AD contra tentativas em sequência.
  const chaves = [`login:${loginAutorizador.toLowerCase()}`];
  const espera = segundosBloqueado(chaves);
  if (espera > 0) {
    return erro(`Muitas tentativas. Tente novamente em ${Math.ceil(espera / 60)} minuto(s).`, 429, {
      headers: { 'Retry-After': String(espera) }
    });
  }

  let autorizador;
  try {
    autorizador = await autenticarNoAd(loginAutorizador, senha);
  } catch (falha) {
    if (falha instanceof FalhaDeAutenticacao && falha.motivo === 'credenciais') {
      registrarFalha(chaves);
      return erro('Login ou senha inválidos.', 401);
    }
    return erro('Não foi possível validar o login agora. Tente novamente em instantes.', 503);
  }

  if (!(await usuarioPodeAcessar(autorizador))) {
    return erro('Este usuário não tem permissão para autorizar exclusões.', 403);
  }
  limparFalhas(chaves);

  // Etapa final bloqueada: login e senha foram validados, mas a exclusão não é executada.
  // Para liberar, remova este retorno.
  return erro('Ação inabilitada.', 403);

  try {
    const { solicitacao, mensagem } = await excluirUsuario({
      login: loginAlvo,
      solicitadoPor: solicitante.login,
      decididoPor: autorizador.login
    });
    return Response.json({ ok: true, mensagem, autorizadoPor: autorizador.nome, solicitacaoId: solicitacao.id });
  } catch (falha) {
    if (falha instanceof ErroExclusao) {
      return erro(falha.message, falha.codigo === 'nao-encontrado' ? 404 : 409);
    }
    console.error('[exclusao] Falha ao excluir:', falha?.message ?? falha);
    return erro('Não foi possível concluir a exclusão.', 500);
  }
}
