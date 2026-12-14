import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE_SESSAO, verificarToken } from './sessao.js';

// Usuário da sessão atual ou null.
export async function usuarioDaSessao() {
  const armazenamento = await cookies();
  return verificarToken(armazenamento.get(COOKIE_SESSAO)?.value);
}

// Para páginas e layouts: sem sessão válida, vai para o login.
export async function exigirSessaoNaPagina() {
  const usuario = await usuarioDaSessao();
  if (!usuario) redirect('/login');
  return usuario;
}

// Para rotas da API: devolve { usuario } ou { resposta } (401) para ser retornada.
export async function exigirSessaoNaApi() {
  const usuario = await usuarioDaSessao();
  if (usuario) return { usuario };
  return { resposta: Response.json({ erro: 'Não autenticado.' }, { status: 401 }) };
}
