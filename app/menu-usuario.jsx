// "use client" é necessário porque o menu usa o dropdown do Bootstrap (data-bs-toggle).
'use client';

import { encerrarSessao } from './encerrar-sessao.js';

// Menu do usuário no topo, no mesmo modelo do AdminLTE (cabeçalho, corpo e rodapé),
// adaptado ao painel e sem foto de perfil. Mostra o usuário que entrou pelo login.
// O menu padrão do AdminLTE é ocultado em globals.css, porque não permite trocar o conteúdo.
export default function MenuUsuario({ usuario }) {
  return (
    <li className="nav-item dropdown user-menu menu-usuario-epe">
      <button
        type="button"
        className="nav-link dropdown-toggle d-flex align-items-center"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        <i className="bi bi-person d-md-none" aria-hidden="true" />
        <span className="d-none d-md-inline">{usuario.nome}</span>
      </button>

      <ul className="dropdown-menu dropdown-menu-lg dropdown-menu-end">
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

        {/* Corpo: atalhos para as telas do painel */}
        <li className="user-body">
          <div className="row">
            <div className="col-6 text-center">
              <a href="/cadastro-usuarios">Cadastro</a>
            </div>
            <div className="col-6 text-center">
              <a href="/list-usuarios">Lista de Usuários</a>
            </div>
          </div>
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
