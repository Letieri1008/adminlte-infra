import { cadastrarNoBancoLocal, listarUsuarios } from '../../../lib/usuarios.js';
import { ErroExclusao } from '../../../lib/banco-teste.js';
import { origemConfiavel } from '../../../lib/origem.js';
import { exigirSessaoNaApi } from '../../../lib/sessao-servidor.js';

// A lista muda a cada cadastro; nunca deve ser servida do cache do Next.js.
export const dynamic = 'force-dynamic';

// R (Read): lista os usuários do banco local de testes.
export async function GET() {
  const { resposta } = await exigirSessaoNaApi();
  if (resposta) return resposta;

  try {
    return Response.json(await listarUsuarios());
  } catch (erro) {
    return Response.json({ erro: erro.message }, { status: 502 });
  }
}

// C (Create): grava o cadastro no banco local de testes (sem AD e sem DBPRD).
export async function POST(request) {
  const { resposta } = await exigirSessaoNaApi();
  if (resposta) return resposta;
  if (!origemConfiavel(request)) return Response.json({ erro: 'Origem não permitida.' }, { status: 403 });

  const corpo = await request.json().catch(() => null);
  if (!corpo || typeof corpo !== 'object') {
    return Response.json({ erro: 'Dados do cadastro inválidos.' }, { status: 400 });
  }

  const texto = (valor, limite) => (typeof valor === 'string' ? valor.trim().slice(0, limite) : '');
  const nome = texto(corpo.FullName, 150).replace(/\s+/g, ' ');
  const cpf = texto(corpo.CPF, 11);
  if (nome.split(' ').length < 2) {
    return Response.json({ erro: 'Informe o nome completo (nome e sobrenome).' }, { status: 400 });
  }
  if (!/^\d{11}$/.test(cpf)) {
    return Response.json({ erro: 'O CPF deve ter 11 números.' }, { status: 400 });
  }

  try {
    const resultado = await cadastrarNoBancoLocal({
      nome,
      cargo: texto(corpo.JobTitleId, 100),
      departamento: texto(corpo.Department, 60),
      matricula: texto(corpo.Matricula, 20),
      cpf
    });
    return Response.json({ ok: true, ...resultado, mensagem: `Cadastro de ${nome} gravado no banco local de testes.` }, { status: 201 });
  } catch (falha) {
    if (falha instanceof ErroExclusao && falha.codigo === 'duplicado') {
      return Response.json({ erro: falha.message }, { status: 409 });
    }
    console.error('[cadastro] Falha ao gravar:', falha?.message ?? falha);
    return Response.json({ erro: 'Não foi possível gravar o cadastro.' }, { status: 500 });
  }
}

