// Banco local (SQLite) usado para testar o fluxo de exclusão de usuários:
// solicitação, notificação e confirmação. Não toca no DBPRD nem no AD.
// Usa o módulo nativo "node:sqlite" do Node.js, sem dependências extras.
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const CAMINHO_PADRAO = 'data/exclusao-teste.sqlite';

const ESQUEMA = `
CREATE TABLE usuarios (
  id           INTEGER PRIMARY KEY,           -- codAgente do banco EPE
  nome         TEXT NOT NULL,
  login        TEXT NOT NULL UNIQUE,
  matricula    TEXT NOT NULL DEFAULT '',
  cargo        TEXT NOT NULL DEFAULT '',
  departamento TEXT NOT NULL DEFAULT '',
  email        TEXT NOT NULL DEFAULT '',
  status       TEXT NOT NULL CHECK (status IN ('Ativo', 'Inativo')),
  excluido_em  TEXT                           -- preenchido quando a exclusão é confirmada
);

CREATE TABLE solicitacoes_exclusao (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id     INTEGER NOT NULL REFERENCES usuarios (id),
  situacao       TEXT NOT NULL DEFAULT 'pendente'
                 CHECK (situacao IN ('pendente', 'confirmada', 'rejeitada', 'cancelada')),
  solicitado_por TEXT NOT NULL,               -- futuramente, o login autenticado
  motivo         TEXT,
  solicitado_em  TEXT NOT NULL,
  decidido_por   TEXT,                        -- futuramente, quem aprovou com login e senha
  decidido_em    TEXT,
  observacao     TEXT
);

-- No máximo uma solicitação pendente por usuário.
CREATE UNIQUE INDEX ux_solicitacao_pendente
  ON solicitacoes_exclusao (usuario_id) WHERE situacao = 'pendente';

CREATE TABLE notificacoes (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  solicitacao_id INTEGER NOT NULL REFERENCES solicitacoes_exclusao (id),
  tipo           TEXT NOT NULL
                 CHECK (tipo IN ('exclusao-solicitada', 'exclusao-confirmada', 'exclusao-rejeitada')),
  mensagem       TEXT NOT NULL,
  lida           INTEGER NOT NULL DEFAULT 0 CHECK (lida IN (0, 1)),
  criada_em      TEXT NOT NULL
);

CREATE INDEX ix_notificacoes_lida ON notificacoes (lida, criada_em);
`;

export function abrirBanco(caminho = process.env.BANCO_TESTE_PATH || CAMINHO_PADRAO) {
  if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true });
  const db = new DatabaseSync(caminho);
  db.exec('PRAGMA foreign_keys = ON');
  return db;
}

export function criarEsquema(db) {
  db.exec(ESQUEMA);
}

export function semearUsuarios(db, usuarios) {
  const inserir = db.prepare(
    `INSERT INTO usuarios (id, nome, login, matricula, cargo, departamento, email, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  emTransacao(db, () => {
    for (const u of usuarios) {
      inserir.run(u.idOrigem, u.nome, u.login, u.matricula, u.cargo, u.departamento, u.email, u.status);
    }
  });
}

// Erro de regra do fluxo de exclusão; "codigo" permite à API escolher a resposta HTTP.
export class ErroExclusao extends Error {
  constructor(codigo, mensagem) {
    super(mensagem);
    this.codigo = codigo; // 'nao-encontrado' | 'pendente' | 'estado-invalido'
  }
}

// Executa em transação. Se já houver uma em andamento (chamada aninhada), só executa.
function emTransacao(db, funcao) {
  if (db.isTransaction) return funcao();
  db.exec('BEGIN');
  try {
    const resultado = funcao();
    db.exec('COMMIT');
    return resultado;
  } catch (erro) {
    db.exec('ROLLBACK');
    throw erro;
  }
}

const agora = () => new Date().toISOString();

// Cadastra um usuário no banco local de testes. Grava só no SQLite; não toca no AD nem no DBPRD.
// "dados" traz: login, nome, matricula, cargo, departamento, email. O id segue o padrão do banco
// (sequência local, como o codAgente do EPE seria atribuído pelo banco de produção).
export function cadastrarUsuario(db, dados) {
  return emTransacao(db, () => {
    const existente = db.prepare('SELECT id, excluido_em FROM usuarios WHERE login = ?').get(dados.login);
    if (existente && !existente.excluido_em) {
      throw new ErroExclusao('duplicado', `O login ${dados.login} já está em uso.`);
    }
    if (existente) {
      throw new ErroExclusao('duplicado', `O login ${dados.login} pertence a um usuário excluído; escolha outro.`);
    }

    const { maxId } = db.prepare('SELECT COALESCE(MAX(id), 0) AS maxId FROM usuarios').get();
    const id = maxId + 1;
    db.prepare(
      `INSERT INTO usuarios (id, nome, login, matricula, cargo, departamento, email, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Ativo')`
    ).run(id, dados.nome, dados.login, dados.matricula ?? '', dados.cargo ?? '', dados.departamento ?? '', dados.email ?? '');
    return { id, login: dados.login };
  });
}

// Usuários que ainda não tiveram a exclusão confirmada, com a solicitação pendente (se houver).
export function listarUsuarios(db) {
  return db
    .prepare(
      `SELECT u.id, u.nome, u.login, u.matricula, u.cargo, u.departamento, u.email, u.status,
              s.id AS solicitacao_pendente_id
         FROM usuarios u
         LEFT JOIN solicitacoes_exclusao s ON s.usuario_id = u.id AND s.situacao = 'pendente'
        WHERE u.excluido_em IS NULL
        ORDER BY u.nome COLLATE NOCASE`
    )
    .all();
}

// Registra o pedido de exclusão e gera a notificação. Não exclui nada ainda.
export function solicitarExclusao(db, { login, solicitadoPor, motivo = null }) {
  return emTransacao(db, () => {
    const usuario = db.prepare('SELECT id, nome, login, excluido_em FROM usuarios WHERE login = ?').get(login);
    if (!usuario || usuario.excluido_em) throw new ErroExclusao('nao-encontrado', `Usuário não encontrado: ${login}`);

    const pendente = db
      .prepare("SELECT id FROM solicitacoes_exclusao WHERE usuario_id = ? AND situacao = 'pendente'")
      .get(usuario.id);
    if (pendente) throw new ErroExclusao('pendente', `Já existe uma exclusão pendente para ${login}.`);

    const quando = agora();
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO solicitacoes_exclusao (usuario_id, solicitado_por, motivo, solicitado_em)
         VALUES (?, ?, ?, ?)`
      )
      .run(usuario.id, solicitadoPor, motivo, quando);

    registrarNotificacao(db, Number(lastInsertRowid), 'exclusao-solicitada',
      `Exclusão de ${usuario.nome} (${usuario.login}) solicitada por ${solicitadoPor}.`, quando);

    return buscarSolicitacao(db, Number(lastInsertRowid));
  });
}

// Confirma a exclusão: marca o usuário como excluído e notifica.
// Hoje basta informar quem decidiu; depois será exigido login e senha do aprovador.
export function confirmarExclusao(db, { solicitacaoId, decididoPor, observacao = null }) {
  return decidir(db, solicitacaoId, 'confirmada', decididoPor, observacao);
}

export function rejeitarExclusao(db, { solicitacaoId, decididoPor, observacao = null }) {
  return decidir(db, solicitacaoId, 'rejeitada', decididoPor, observacao);
}

// Pedido e confirmação na mesma transação: ou o usuário é excluído com a solicitação
// confirmada e as duas notificações, ou nada é gravado.
// "solicitadoPor" é quem estava na sessão; "decididoPor" é quem autorizou com login e senha.
export function excluirComAprovacao(db, { login, solicitadoPor, decididoPor, motivo = null }) {
  return emTransacao(db, () => {
    const solicitacao = solicitarExclusao(db, { login, solicitadoPor, motivo });
    const confirmada = confirmarExclusao(db, { solicitacaoId: solicitacao.id, decididoPor });
    const notificacao = db
      .prepare("SELECT mensagem FROM notificacoes WHERE solicitacao_id = ? AND tipo = 'exclusao-confirmada'")
      .get(confirmada.id);
    return { solicitacao: confirmada, mensagem: notificacao?.mensagem ?? '' };
  });
}

function decidir(db, solicitacaoId, situacao, decididoPor, observacao) {
  return emTransacao(db, () => {
    const solicitacao = buscarSolicitacao(db, solicitacaoId);
    if (!solicitacao) throw new ErroExclusao('nao-encontrado', `Solicitação não encontrada: ${solicitacaoId}`);
    if (solicitacao.situacao !== 'pendente') {
      throw new ErroExclusao('estado-invalido', `A solicitação ${solicitacaoId} já está ${solicitacao.situacao}.`);
    }

    const quando = agora();
    db.prepare(
      `UPDATE solicitacoes_exclusao
          SET situacao = ?, decidido_por = ?, decidido_em = ?, observacao = ?
        WHERE id = ?`
    ).run(situacao, decididoPor, quando, observacao, solicitacaoId);

    const confirmada = situacao === 'confirmada';
    if (confirmada) {
      db.prepare('UPDATE usuarios SET excluido_em = ? WHERE id = ?').run(quando, solicitacao.usuario_id);
    }

    const usuario = db.prepare('SELECT nome, login FROM usuarios WHERE id = ?').get(solicitacao.usuario_id);
    registrarNotificacao(
      db,
      solicitacaoId,
      confirmada ? 'exclusao-confirmada' : 'exclusao-rejeitada',
      `Exclusão de ${usuario.nome} (${usuario.login}) ${confirmada ? 'confirmada' : 'rejeitada'} por ${decididoPor}.`,
      quando
    );

    return buscarSolicitacao(db, solicitacaoId);
  });
}

function registrarNotificacao(db, solicitacaoId, tipo, mensagem, criadaEm) {
  db.prepare(
    'INSERT INTO notificacoes (solicitacao_id, tipo, mensagem, criada_em) VALUES (?, ?, ?, ?)'
  ).run(solicitacaoId, tipo, mensagem, criadaEm);
}

export function buscarSolicitacao(db, id) {
  return db.prepare('SELECT * FROM solicitacoes_exclusao WHERE id = ?').get(id);
}

export function listarSolicitacoes(db, situacao = null) {
  return situacao
    ? db.prepare('SELECT * FROM solicitacoes_exclusao WHERE situacao = ? ORDER BY id DESC').all(situacao)
    : db.prepare('SELECT * FROM solicitacoes_exclusao ORDER BY id DESC').all();
}

export function listarNotificacoes(db, { somenteNaoLidas = false } = {}) {
  return db
    .prepare(
      `SELECT * FROM notificacoes ${somenteNaoLidas ? 'WHERE lida = 0' : ''} ORDER BY id DESC`
    )
    .all();
}

export function marcarNotificacaoLida(db, id) {
  db.prepare('UPDATE notificacoes SET lida = 1 WHERE id = ?').run(id);
}
