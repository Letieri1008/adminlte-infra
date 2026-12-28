// "use client" é necessário porque o menu abre ao passar o mouse e mantém esse estado.
'use client';

import { useEffect, useRef, useState } from 'react';
import { encerrarSessao } from './encerrar-sessao.js';

// Menu do usuário no topo. Abre ao passar o mouse (e também ao clicar, para toque).
// Mostra só os dados da sessão vindos do Active Directory; não há atalhos de navegação aqui.
// O dropdown do Bootstrap não é usado (sem data-bs-toggle), para o estado ficar nesta tela.
export default function MenuUsuario({ usuario }) {
  const [aberto, setAberto] = useState(false);
  const referencia = useRef(null);

  // Toque em tela sensível: fecha ao tocar fora do menu (com o mouse, o fechamento é pelo mouseleave).
  useEffect(() => {
    if (!aberto) return undefined;
    function fecharFora(evento) {
      if (!referencia.current?.contains(evento.target)) setAberto(false);
    }
    document.addEventListener('pointerdown', fecharFora);
    return () => document.removeEventListener('pointerdown', fecharFora);
  }, [aberto]);

  return (
    <li
      ref={referencia}
      onKeyDown={e => { if (e.key === "Escape") setAberto(false); }}
      className={`nav-item dropdown user-menu menu-usuario-epe${aberto ? ' show' : ''}`}
      onMouseEnter={() => setAberto(true)}
      onMouseLeave={() => setAberto(false)}
    >
      <button
        type="button"
        className="nav-link dropdown-toggle d-flex align-items-center"
        aria-label="Menu do usuário" aria-expanded={aberto}
        onClick={() => setAberto(true)}
      >
        <span className="avatar" aria-hidden="true">{(usuario.nome || usuario.login).split(" ").slice(0,2).map(parte => parte[0]).join("").toUpperCase()}</span>
        <span className="d-none d-md-inline">{usuario.nome}</span>
      </button>

      <ul className={`dropdown-menu dropdown-menu-lg dropdown-menu-end${aberto ? ' show' : ''}`}>
        {/* Cabeçalho: nome, login e departamento vindos do Active Directory */}
        <li className="user-header text-bg-primary">
          <p>
            {usuario.nome}
            <small>
              {usuario.login}
              {usuario.departamento ? ` · ${usuario.departamento}` : ''}
            </small>
          </p>
        </li>

        {/* Dados da sessão: credenciais e informações do usuário autenticado */}
        <li className="user-body">
          <dl className="menu-usuario-dados mb-0">
            <dt>Usuário (login)</dt>
            <dd>{usuario.login}</dd>
            <dt>Nome</dt>
            <dd>{usuario.nome}</dd>
            <dt>Departamento</dt>
            <dd>{usuario.departamento || 'Não informado'}</dd>
            <dt>Acesso</dt>
            <dd>Autorizado (grupo !INFRA ou exceção)</dd>
          </dl>
        </li>

        <li className="user-footer">
          <button type="button" className="btn btn-outline-danger float-end" onClick={encerrarSessao}>
            Sair
          </button>
        </li>
      </ul>
    </li>
  );
}
