// "use client" é necessário porque a lista guarda estado, busca os dados e reage à digitação.
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '@adminlte/react';
import { animarFade } from '../../../design/keyframes/fade.js';
import ModalExclusao from './modal-exclusao.jsx';
import AvisoExclusao from './aviso-exclusao.jsx';

// Tempo (em milissegundos) entre o início do fade de uma linha e o da próxima.
const INTERVALO_ENTRE_LINHAS_MS = 60;

// Só as primeiras linhas escalonam o fade; as demais aparecem junto com a última.
const MAX_LINHAS_ESCALONADAS = 15;

// Quantidade de usuários por página.
const USUARIOS_POR_PAGINA = 20;

// Colunas da tabela. "chave" é o nome da propriedade em cada usuário devolvido pela API.
const COLUNAS = [
  { chave: 'nome', titulo: 'Nome' },
  { chave: 'login', titulo: 'Login' },
  { chave: 'matricula', titulo: 'Matrícula' },
  { chave: 'cargo', titulo: 'Cargo' },
  { chave: 'departamento', titulo: 'Departamento' },
  { chave: 'email', titulo: 'E-mail' },
  { chave: 'status', titulo: 'Status' }
];

// Colunas visíveis na tabela: as de dados mais a coluna de ações (excluir).
const TOTAL_COLUNAS = COLUNAS.length + 1;

// Remove acentos e maiúsculas para a busca ignorar essas diferenças.
function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// Números das páginas exibidas no rodapé: a atual e até duas de cada lado.
function paginasVisiveis(atual, total) {
  const inicio = Math.max(1, Math.min(atual - 2, total - 4));
  const fim = Math.min(total, inicio + 4);
  return Array.from({ length: fim - inicio + 1 }, (_, i) => inicio + i);
}

// Elemento que começa invisível (opacity 0) e aparece com o fade da área de cadastro.
// "como" define a tag (div, tr...) e "indice" a posição na sequência de aparição.
function ComFade({ como: Tag = 'div', indice = 0, children, ...props }) {
  const ref = useRef(null);

  useEffect(
    () => animarFade(ref.current, Math.min(indice, MAX_LINHAS_ESCALONADAS) * INTERVALO_ENTRE_LINHAS_MS),
    [indice]
  );

  return (
    <Tag ref={ref} style={{ opacity: 0 }} {...props}>
      {children}
    </Tag>
  );
}

// Linha que ocupa a tabela inteira (carregando, erro ou lista vazia).
function LinhaMensagem({ children, className = 'text-secondary' }) {
  return (
    <ComFade como="tr" indice={1}>
      <td colSpan={TOTAL_COLUNAS} className={`text-center py-4 ${className}`}>
        {children}
      </td>
    </ComFade>
  );
}

export default function TabelaUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  // Usuário cuja exclusão está sendo confirmada no modal (null = modal fechado).
  const [usuarioParaExcluir, setUsuarioParaExcluir] = useState(null);
  // Aviso exibido depois que uma exclusão é concluída.
  const [aviso, setAviso] = useState(null);

  const [busca, setBusca] = useState('');
  const [cargoFiltro, setCargoFiltro] = useState('');
  const [pagina, setPagina] = useState(1);

  // Lê a lista na API. "forcar" ignora o cache curto do servidor (botão Atualizar).
  const carregar = useCallback(async (forcar = false) => {
    setCarregando(true);
    setErro(null);
    try {
      const resposta = await fetch(forcar ? '/api/usuarios?atualizar=1' : '/api/usuarios', {
        cache: 'no-store'
      });
      const dados = await resposta.json().catch(() => null);
      if (!resposta.ok) throw new Error(dados?.erro ?? 'Não foi possível carregar os usuários.');

      setUsuarios(dados.usuarios ?? []);
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Chamado pelo modal quando a exclusão termina: fecha o modal, mostra o aviso e recarrega a lista.
  function aoExcluir(resultado) {
    setAviso({ id: Date.now(), ...resultado });
    setUsuarioParaExcluir(null);
    carregar(true);
  }

  // Cargos sem repetição, em ordem alfabética, para as opções do filtro.
  const cargos = useMemo(
    () => [...new Set(usuarios.map((usuario) => usuario.cargo).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [usuarios]
  );

  const usuariosFiltrados = useMemo(() => {
    const termo = normalizar(busca.trim());
    return usuarios.filter(
      (usuario) =>
        (!cargoFiltro || usuario.cargo === cargoFiltro) &&
        (!termo || COLUNAS.some((coluna) => normalizar(usuario[coluna.chave]).includes(termo)))
    );
  }, [usuarios, busca, cargoFiltro]);

  const totalPaginas = Math.max(1, Math.ceil(usuariosFiltrados.length / USUARIOS_POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const inicio = (paginaAtual - 1) * USUARIOS_POR_PAGINA;
  const usuariosDaPagina = usuariosFiltrados.slice(inicio, inicio + USUARIOS_POR_PAGINA);

  // Controles no canto direito do cabeçalho: busca, filtro de cargo, atualizar e novo usuário.
  const ferramentas = (
    <ComFade indice={0} className="d-flex align-items-center gap-2">
      <div className="input-group input-group-sm">
        <span className="input-group-text">
          <i className="bi bi-search" aria-hidden="true" />
        </span>
        <input
          type="search"
          className="form-control"
          placeholder="Buscar usuários"
          aria-label="Buscar usuários"
          value={busca}
          onChange={(evento) => {
            setBusca(evento.target.value);
            setPagina(1);
          }}
        />
      </div>
      <select
        className="form-select form-select-sm"
        aria-label="Filtrar por cargo"
        value={cargoFiltro}
        onChange={(evento) => {
          setCargoFiltro(evento.target.value);
          setPagina(1);
        }}
      >
        <option value="">Todos os cargos</option>
        {cargos.map((cargo) => (
          <option key={cargo} value={cargo}>
            {cargo}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="btn btn-outline-secondary btn-sm"
        title="Atualizar lista"
        aria-label="Atualizar lista"
        onClick={() => carregar(true)}
        disabled={carregando}
      >
        <i className="bi bi-arrow-clockwise" aria-hidden="true" />
      </button>
      <a href="/cadastro-usuarios" className="btn btn-primary btn-sm text-nowrap">
        <i className="bi bi-person-plus me-1" aria-hidden="true" />
        Novo usuário
      </a>
    </ComFade>
  );

  // Rodapé: contagem e paginação (só quando há usuários para mostrar).
  const rodape =
    usuariosFiltrados.length > 0 ? (
      <div className="d-flex justify-content-between align-items-center">
        <span className="text-secondary small">
          Mostrando {inicio + 1} a {inicio + usuariosDaPagina.length} de {usuariosFiltrados.length} usuários
        </span>
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item${paginaAtual === 1 ? ' disabled' : ''}`}>
            <button type="button" className="page-link" aria-label="Página anterior" onClick={() => setPagina(paginaAtual - 1)}>
              &laquo;
            </button>
          </li>
          {paginasVisiveis(paginaAtual, totalPaginas).map((numero) => (
            <li key={numero} className={`page-item${numero === paginaAtual ? ' active' : ''}`}>
              <button type="button" className="page-link" onClick={() => setPagina(numero)}>
                {numero}
              </button>
            </li>
          ))}
          <li className={`page-item${paginaAtual === totalPaginas ? ' disabled' : ''}`}>
            <button type="button" className="page-link" aria-label="Próxima página" onClick={() => setPagina(paginaAtual + 1)}>
              &raquo;
            </button>
          </li>
        </ul>
      </div>
    ) : undefined;

  return (
    <>
    <section className="indicadores" aria-label="Resumo da lista completa">
      {[
        ['Usuários', usuarios.length, 'people'],
        ['Ativos', usuarios.filter(u => u.status === 'Ativo').length, 'person-check'],
        ['Inativos', usuarios.filter(u => u.status === 'Inativo').length, 'person-dash'],
        ['Cargos', cargos.length, 'briefcase']
      ].map(([nome, valor, icone]) => (
        <div className="kpi" key={nome}>
          <div>{nome}<strong>{carregando || erro ? '—' : valor.toLocaleString('pt-BR')}</strong></div>
          <i className={'bi bi-' + icone} aria-hidden="true" />
        </div>
      ))}
    </section>
    <Card
      title={`Usuários (${usuariosFiltrados.length})`}
      tools={ferramentas}
      footer={rodape}
      headerClass="cabecalho-lista d-flex align-items-center justify-content-between"
      bodyClass="p-0"
      footerClass="py-2"
    >
      <div className="table-responsive tabela-usuarios" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
        <table className="table table-sm table-hover align-middle text-nowrap mb-0">
          <thead>
            <tr>
              {COLUNAS.map((coluna) => (
                <th key={coluna.chave} scope="col" className="fw-normal">
                  {coluna.titulo}
                </th>
              ))}
              <th scope="col" className="fw-normal text-end">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <LinhaMensagem>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                Carregando usuários...
              </LinhaMensagem>
            ) : erro ? (
              <LinhaMensagem className="text-danger">{erro}</LinhaMensagem>
            ) : usuariosDaPagina.length === 0 ? (
              <LinhaMensagem>
                {usuarios.length === 0 ? 'Nenhum usuário encontrado.' : 'Nenhum usuário encontrado para os filtros.'}
              </LinhaMensagem>
            ) : (
              usuariosDaPagina.map((usuario, indice) => (
                <ComFade como="tr" key={usuario.id} indice={indice + 1}>
                  {COLUNAS.map((coluna) => (
                    <td key={coluna.chave}>
                      {coluna.chave === 'status' ? (
                        <span className={`badge rounded-pill ${usuario.status === 'Ativo' ? 'text-bg-success' : 'text-bg-secondary'}`}>
                          {usuario.status}
                        </span>
                      ) : (
                        usuario[coluna.chave] || '—'
                      )}
                    </td>
                  ))}
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm lh-1 py-1"
                      title="Excluir usuário"
                      aria-label={`Excluir ${usuario.nome}`}
                      onClick={() => setUsuarioParaExcluir(usuario)}
                    >
                      <i className="bi bi-trash" aria-hidden="true" />
                    </button>
                  </td>
                </ComFade>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>

    {usuarioParaExcluir && (
      <ModalExclusao
        usuario={usuarioParaExcluir}
        aoFechar={() => setUsuarioParaExcluir(null)}
        aoExcluido={aoExcluir}
      />
    )}
    {aviso && <AvisoExclusao key={aviso.id} aviso={aviso} aoFechar={() => setAviso(null)} />}
    </>
  );
}
