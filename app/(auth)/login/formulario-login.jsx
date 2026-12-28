// "use client": o formulário guarda estado, envia o login e reage à resposta.
// Nada é gravado no navegador (sem localStorage, sessionStorage nem cookies pelo código da página),
// e os campos pedem ao navegador para não salvar usuário e senha.
'use client';

import { useEffect, useRef, useState } from 'react';
import { aplicarBotaoSalvar } from '../../../design/keyframes/button-save.js';
import { iniciarLoadingBotao } from '../../../design/keyframes/loading-button.js';

// Tempo (em milissegundos) entre o início do fade de um item e o do próximo.
const INTERVALO_ENTRE_ITENS_MS = 80;

// Tempo mínimo em que a tela "Verificando credenciais..." fica visível, para não piscar
// quando o servidor responde muito rápido.
const TEMPO_MINIMO_CARREGAMENTO_MS = 1500;

// Item com fade de entrada feito em CSS (classe login-entrada). Não depende do JavaScript:
// o servidor já entrega a tela visível, sem risco de formulário invisível se a hidratação atrasar.
function ComFade({ indice, className, children }) {
  const classes = className ? `login-entrada ${className}` : 'login-entrada';
  return (
    <div className={classes} style={{ animationDelay: `${indice * INTERVALO_ENTRE_ITENS_MS}ms` }}>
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

    const inicio = Date.now();
    try {
      const resposta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: login.trim(), senha })
      });
      const dados = await resposta.json().catch(() => null);

      const decorrido = Date.now() - inicio;
      if (decorrido < TEMPO_MINIMO_CARREGAMENTO_MS) {
        await new Promise((resolver) => setTimeout(resolver, TEMPO_MINIMO_CARREGAMENTO_MS - decorrido));
      }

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
      {enviando && (
        <div className="login-carregando" role="status" aria-live="polite">
          <div className="login-carregando-cartao">
            <span className="spinner-border text-primary" aria-hidden="true" />
            <p className="mb-0 mt-3 fw-semibold">Verificando credenciais...</p>
            <p className="mb-0 small text-muted">Consultando o Active Directory</p>
          </div>
        </div>
      )}

      <ComFade indice={0}>
        <h2>Acessar o painel</h2>
        <p>Use suas credenciais de rede da EPE.</p>
      </ComFade>

      {erro && (
        <div className="alert alert-danger py-2" role="alert">
          <i className="bi bi-exclamation-triangle me-2" aria-hidden="true" />
          {erro}
        </div>
      )}

      <label htmlFor="login">Usuário</label>
      <ComFade indice={1} className="input-group mb-3">
        <input
          id="login" ref={loginRef}
          type="text"
          className="form-control"
          placeholder="nome.sobrenome"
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

      <label htmlFor="senha">Senha</label>
      <ComFade indice={2} className="input-group mb-3">
        <input
          id="senha" ref={senhaRef}
          type={mostrarSenha ? 'text' : 'password'}
          className="form-control"
          placeholder="Digite sua senha"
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
    <div className="restrito"><i className="bi bi-lock" /> Acesso restrito a usuários autorizados</div>
    </form>
  );
}
