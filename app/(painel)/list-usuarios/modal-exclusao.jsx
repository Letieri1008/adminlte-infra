// "use client": o modal controla o Bootstrap, guarda as etapas e envia a autorização.
'use client';

import { useEffect, useRef, useState } from 'react';
import { Modal } from '@adminlte/react';
import { animarFade } from '../../../design/keyframes/fade.js';
import { aplicarBotaoSalvar } from '../../../design/keyframes/button-save.js';
import { iniciarLoadingBotao } from '../../../design/keyframes/loading-button.js';

// Identificador do modal (o Bootstrap localiza o elemento por ele).
const ID_MODAL = 'modal-exclusao';
const ID_FORM_AUTORIZACAO = 'form-autorizacao-exclusao';

// Tempo (em milissegundos) que o texto "Finalizando..." fica visível antes de fechar o modal.
const ATRASO_FINALIZACAO_MS = 1500;

// Tempo entre o fade de um item do modal e o do próximo.
const INTERVALO_ENTRE_ITENS_MS = 70;

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

// Item que aparece com o mesmo fade da tela de cadastro.
function ComFade({ indice = 0, className, children }) {
  const ref = useRef(null);
  useEffect(() => animarFade(ref.current, indice * INTERVALO_ENTRE_ITENS_MS), [indice]);
  return (
    <div ref={ref} className={className} style={{ opacity: 0 }}>
      {children}
    </div>
  );
}

// Botão com a elevação ao passar o mouse e o "apertar" ao clicar (design/keyframes/button-save.js).
function BotaoAnimado({ children, ...props }) {
  const ref = useRef(null);
  useEffect(() => aplicarBotaoSalvar(ref.current), []);
  return (
    <button ref={ref} {...props}>
      {children}
    </button>
  );
}

// Botão desabilitado que pulsa enquanto a exclusão termina (design/keyframes/loading-button.js).
function BotaoCarregando({ children }) {
  const ref = useRef(null);
  useEffect(() => iniciarLoadingBotao(ref.current), []);
  return (
    <button ref={ref} type="button" className="btn btn-danger" disabled>
      {children}
    </button>
  );
}

function DadoDoUsuario({ rotulo, valor }) {
  return (
    <>
      <dt className="col-sm-4 fw-normal text-secondary">{rotulo}</dt>
      <dd className="col-sm-8 mb-1">{valor || '—'}</dd>
    </>
  );
}

// Fluxo da exclusão, em três etapas dentro do modal nativo do AdminLTE:
//   aviso -> autorizacao (login e senha) -> processando (texto de finalização).
// "aoExcluido" recebe { mensagem, autorizadoPor } depois que o modal fecha.
export default function ModalExclusao({ usuario, aoFechar, aoExcluido }) {
  const [etapa, setEtapa] = useState('aviso');
  const [fase, setFase] = useState('validando'); // texto da etapa "processando"
  const [loginAutorizador, setLoginAutorizador] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(null);

  const instanciaRef = useRef(null);
  const resultadoRef = useRef(null);
  // Sempre as versões mais recentes, para os eventos registrados uma única vez.
  const aoFecharRef = useRef(aoFechar);
  const aoExcluidoRef = useRef(aoExcluido);
  aoFecharRef.current = aoFechar;
  aoExcluidoRef.current = aoExcluido;

  // Abre o modal pelo Bootstrap, usando o mesmo módulo que o BootstrapBundle já carrega.
  useEffect(() => {
    let cancelado = false;
    const elemento = document.getElementById(ID_MODAL);

    const aoOcultar = () => {
      if (resultadoRef.current) aoExcluidoRef.current(resultadoRef.current);
      else aoFecharRef.current();
    };
    elemento.addEventListener('hidden.bs.modal', aoOcultar);

    import('bootstrap/dist/js/bootstrap.bundle.min.js').then((modulo) => {
      if (cancelado) return;
      const BsModal = modulo.Modal ?? modulo.default?.Modal;
      // Janela estática: clicar fora ou apertar Esc não fecha no meio da autorização.
      instanciaRef.current = new BsModal(elemento, { backdrop: 'static', keyboard: false });
      instanciaRef.current.show();
    });

    return () => {
      cancelado = true;
      elemento?.removeEventListener('hidden.bs.modal', aoOcultar);
      instanciaRef.current?.dispose();
      // Garante que nada fique para trás se a tela for trocada com o modal aberto.
      document.querySelectorAll('.modal-backdrop').forEach((fundo) => fundo.remove());
      document.body.classList.remove('modal-open');
      document.body.style.removeProperty('overflow');
      document.body.style.removeProperty('padding-right');
    };
  }, []);

  // Durante o processamento o botão de fechar do cabeçalho fica oculto (ver globals.css).
  useEffect(() => {
    const elemento = document.getElementById(ID_MODAL);
    if (elemento) elemento.dataset.processando = String(etapa === 'processando');
  }, [etapa]);

  async function autorizar(evento) {
    evento.preventDefault();
    if (!loginAutorizador.trim() || !senha) return;

    const corpo = JSON.stringify({ login: loginAutorizador.trim(), senha });
    // A senha sai do estado assim que é enviada: não fica guardada na tela.
    setSenha('');
    setErro(null);
    setFase('validando');
    setEtapa('processando');

    try {
      const resposta = await fetch(`/api/usuarios/${encodeURIComponent(usuario.login)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: corpo
      });
      const dados = await resposta.json().catch(() => null);

      if (!resposta.ok) {
        setErro(dados?.erro ?? 'Não foi possível excluir o usuário.');
        setEtapa('autorizacao');
        return;
      }

      // Login e senha confirmados: mostra o texto de finalização antes de fechar.
      setFase('finalizando');
      await esperar(ATRASO_FINALIZACAO_MS);
      resultadoRef.current = { mensagem: dados.mensagem, autorizadoPor: dados.autorizadoPor, usuario };
      instanciaRef.current?.hide();
    } catch {
      setErro('Sem conexão com o servidor. Tente novamente.');
      setEtapa('autorizacao');
    }
  }

  let titulo = 'Excluir usuário';
  let corpo;
  let rodape;

  if (etapa === 'aviso') {
    corpo = (
      <>
        <ComFade indice={0}>
          <div className="alert alert-warning d-flex gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill mt-1" aria-hidden="true" />
            <div>
              <strong>Atenção: esta ação não pode ser desfeita.</strong>
              <div>O usuário sairá da lista e a exclusão ficará registrada com quem a autorizou.</div>
            </div>
          </div>
        </ComFade>
        <ComFade indice={1}>
          <dl className="row mb-3">
            <DadoDoUsuario rotulo="Nome" valor={usuario.nome} />
            <DadoDoUsuario rotulo="Login" valor={usuario.login} />
            <DadoDoUsuario rotulo="Matrícula" valor={usuario.matricula} />
            <DadoDoUsuario rotulo="Cargo" valor={usuario.cargo} />
            <DadoDoUsuario rotulo="Departamento" valor={usuario.departamento} />
            <DadoDoUsuario rotulo="Status" valor={usuario.status} />
          </dl>
        </ComFade>
        <ComFade indice={2}>
          <p className="text-secondary small mb-0">
            Nesta fase de testes a exclusão é feita no banco local; o Active Directory não é alterado.
          </p>
        </ComFade>
      </>
    );
    rodape = (
      <>
        <button type="button" className="btn btn-outline-secondary" data-bs-dismiss="modal">
          Cancelar
        </button>
        <BotaoAnimado type="button" className="btn btn-danger" onClick={() => setEtapa('autorizacao')}>
          <i className="bi bi-arrow-right-circle me-1" aria-hidden="true" />
          Continuar
        </BotaoAnimado>
      </>
    );
  } else if (etapa === 'autorizacao') {
    titulo = 'Autorizar exclusão';
    corpo = (
      <form id={ID_FORM_AUTORIZACAO} onSubmit={autorizar} noValidate>
        <ComFade indice={0}>
          <p className="mb-3">
            Para excluir <strong>{usuario.nome}</strong>, alguém com permissão precisa confirmar com o login e a senha
            de rede.
          </p>
        </ComFade>

        {erro && (
          <div className="alert alert-danger d-flex gap-2 py-2" role="alert">
            <i className="bi bi-x-circle-fill mt-1" aria-hidden="true" />
            <div>{erro}</div>
          </div>
        )}

        <ComFade indice={1} className="mb-3">
          <label className="form-label" htmlFor="autorizador-login">
            Login de quem autoriza
          </label>
          <input
            id="autorizador-login"
            type="text"
            className="form-control"
            placeholder="nome.sobrenome"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={64}
            required
            value={loginAutorizador}
            onChange={(evento) => setLoginAutorizador(evento.target.value)}
          />
        </ComFade>
        <ComFade indice={2}>
          <label className="form-label" htmlFor="autorizador-senha">
            Senha
          </label>
          <input
            id="autorizador-senha"
            type="password"
            className="form-control"
            autoComplete="new-password"
            maxLength={256}
            required
            value={senha}
            onChange={(evento) => setSenha(evento.target.value)}
          />
        </ComFade>
      </form>
    );
    rodape = (
      <>
        <button type="button" className="btn btn-outline-secondary" onClick={() => setEtapa('aviso')}>
          Voltar
        </button>
        <BotaoAnimado
          type="submit"
          form={ID_FORM_AUTORIZACAO}
          className="btn btn-danger"
          disabled={!loginAutorizador.trim() || !senha}
        >
          <i className="bi bi-shield-check me-1" aria-hidden="true" />
          Autorizar exclusão
        </BotaoAnimado>
      </>
    );
  } else {
    titulo = 'Autorizar exclusão';
    corpo = (
      <ComFade indice={0} className="text-center py-4">
        <div className="spinner-border text-danger mb-3" role="status" aria-hidden="true" />
        <p className="fs-5 mb-1" role="status" aria-live="polite">
          {fase === 'validando' ? 'Validando login e senha...' : 'Finalizando a exclusão...'}
        </p>
        <p className="text-secondary small mb-0">Não feche esta janela.</p>
      </ComFade>
    );
    rodape = (
      <BotaoCarregando>
        <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
        Aguarde...
      </BotaoCarregando>
    );
  }

  return (
    <Modal id={ID_MODAL} title={titulo} centered footer={rodape}>
      {corpo}
    </Modal>
  );
}
