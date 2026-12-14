import 'server-only';
import { existsSync } from 'node:fs';
import {
  CAMINHO_PADRAO,
  abrirBanco,
  cadastrarUsuario,
  excluirComAprovacao,
  listarUsuarios as listarUsuariosDoBanco
} from './banco-teste.js';

function abrirBancoDeTeste() {
  const caminho = process.env.BANCO_TESTE_PATH || CAMINHO_PADRAO;
  if (!existsSync(caminho)) {
    throw new Error('Banco local de testes não encontrado. Execute "npm run banco:criar".');
  }
  return abrirBanco(caminho);
}

// Retorna { geradoEm, usuarios, avisos } lidos do banco local de testes
// (criado por "npm run banco:criar"). Ainda não consulta o DBPRD.
export async function listarUsuarios() {
  const db = abrirBancoDeTeste();
  try {
    return {
      geradoEm: new Date().toISOString(),
      usuarios: listarUsuariosDoBanco(db),
      avisos: []
    };
  } finally {
    db.close();
  }
}

// Grava um cadastro no banco local de testes. Gera o login (nome.sobrenome, sem acentos)
// e o e-mail corporativo. Não toca no AD nem no DBPRD.
export async function cadastrarNoBancoLocal({ nome, cargo, departamento, matricula, cpf }) {
  const partes = nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z\s]/g, '')
    .split(' ')
    .filter(Boolean);
  const login = `${partes[0]}.${partes[partes.length - 1]}`;
  const db = abrirBancoDeTeste();
  try {
    const { id } = cadastrarUsuario(db, {
      login,
      nome,
      matricula,
      cargo,
      departamento,
      email: `${login}@epe.gov.br`
    });
    return { id, login };
  } finally {
    db.close();
  }
}
// Lança ErroExclusao (com "codigo") se o usuário não existir ou já tiver exclusão pendente.
export async function excluirUsuario({ login, solicitadoPor, decididoPor }) {
  const db = abrirBancoDeTeste();
  try {
    return excluirComAprovacao(db, { login, solicitadoPor, decididoPor });
  } finally {
    db.close();
  }
}
