// "use client": o formulário guarda estado, envia o login e reage à resposta.
// Nada é gravado no navegador (sem localStorage, sessionStorage nem cookies pelo código da página),
// e os campos pedem ao navegador para não salvar usuário e senha.
'use client';

import { useEffect, useRef, useState } from 'react';
import { animarFade } from '../../../design/keyframes/fade.js';
import { aplicarBotaoSalvar } from '../../../design/keyframes/button-save.js';
import { iniciarLoadingBotao } from '../../../design/keyframes/loading-button.js';

// Tempo (em milissegundos) entre o início do fade de um item e o do próximo.
const INTERVALO_ENTRE_ITENS_MS = 80;

// Item que começa invisível e aparece com o mesmo fade da tela de cadastro.
function ComFade({ indice, className, children }) {
  const ref = useRef(null);
  useEffect(() => animarFade(ref.current, indice * INTERVALO_ENTRE_ITENS_MS), [indice]);
  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  );
}

// "proxima" é o caminho para onde ir depois de entrar (já validado no servidor).
export default function FormularioLogin({ proxima }) {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  const botaoRef = useRef(null);
  const loginRef = useRef(null);
  const senhaRef = useRef(null);

  useEffect(() => aplicarBotaoSalvar(botaoRef.current), []);
  useEffect(() => {
    if (enviando) return iniciarLoadingBotao(botaoRef.current);
  }, [enviando]);

  async function entrar(evento) {
    evento.preventDefault();
    setErro(null);
    setEnviando(true);

    try {
      const resposta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: login.trim(), senha })
      });
      const dados = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        setErro(dados?.erro ?? 'Não foi possível entrar. Tente novamente.');
        // Senha errada: limpa só a senha e devolve o foco a ela.
        if (resposta.status === 401) {
          setSenha('');
          senhaRef.current?.focus();
        }
        setEnviando(false);
        return;
      }

      // Recarga completa para o servidor desenhar o painel já com a sessão.
      window.location.replace(proxima);
    } catch {
      setErro('Sem conexão com o servidor. Tente novamente.');
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={entrar} noValidate>
      <ComFade indice={0}>
        <p className="login-box-msg">Entre com seu usuário e senha de rede</p>
        {/* mensagem pequena de aviso de restrição de acesso, logo abaixo do título */}
        <p className="text-muted small text-center mb-3">Painel restrito ao grupo de acesso autorizado</p>
      </ComFade>

      {erro && (
        <div className="alert alert-danger py-2" role="alert">
          <i className="bi bi-exclamation-triangle me-2" aria-hidden="true" />
          {erro}
        </div>
      )}

      <ComFade indice={1} className="input-group mb-3">
        <input
          ref={loginRef}
          type="text"
          className="form-control"
          placeholder="Usuário (ex.: nome.sobrenome)"
          aria-label="Usuário"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={64}
          required
          value={login}
          onChange={(evento) => setLogin(evento.target.value)}
          disabled={enviando}
        />
        <span className="input-group-text">
          <i className="bi bi-person" aria-hidden="true" />
        </span>
      </ComFade>

      <ComFade indice={2} className="input-group mb-3">
        <input
          ref={senhaRef}
          type={mostrarSenha ? 'text' : 'password'}
          className="form-control"
          placeholder="Senha"
          aria-label="Senha"
          autoComplete="new-password"
          maxLength={256}
          required
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          disabled={enviando}
        />
        <button
          type="button"
          className="input-group-text"
          title={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setMostrarSenha((atual) => !atual)}
        >
          <i className={`bi ${mostrarSenha ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
        </button>
      </ComFade>

      <ComFade indice={3}>
        <div className="d-grid">
          <button
            ref={botaoRef}
            type="submit"
            className="btn btn-primary"
            disabled={enviando || !login.trim() || !senha}
          >
            {enviando ? (
              <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
            ) : (
              <i className="bi bi-box-arrow-in-right me-1" aria-hidden="true" />
            )}
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>
        </div>
      </ComFade>
    </form>
  );
}
