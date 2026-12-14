// "use client" indica que este arquivo roda no navegador.
// É necessário porque o formulário reage a cliques, guarda estado e executa animações.
'use client';

import { useEffect, useRef, useState } from 'react';
import { Card } from '@adminlte/react';
import { animarFade } from '../../../design/keyframes/fade.js';
import { aplicarBotaoSalvar } from '../../../design/keyframes/button-save.js';
import { iniciarLoadingBotao } from '../../../design/keyframes/loading-button.js';
import { animarEntradaToast, animarSaidaToast } from '../../../design/keyframes/toast.js';
import { camposCadastroUsuario } from './campos.js';

// ---------------------------------------------------------------------
// CONFIGURAÇÕES
// ---------------------------------------------------------------------

// Identificador do formulário. Os botões do rodapé usam esse id
// para saber qual formulário enviar ou limpar.
const FORM_ID = 'form-cadastro-usuario';

// Tempo (em milissegundos) entre o início do fade de um campo e o do próximo.
const INTERVALO_ENTRE_CAMPOS_MS = 60;

// Tempo (em milissegundos) que o loading fica na tela antes do resultado.
const ATRASO_CONFIRMACAO_MS = 1500;

// Tempo (em milissegundos) que o toast de resultado fica visível antes de sumir sozinho.
const DURACAO_TOAST_MS = 5000;

// Largura do campo na grade do Bootstrap (12 colunas no total).
// O rótulo ocupa 3 colunas; o campo ocupa o restante (9) ou parte dele (4).
const CLASSE_LARGURA = {
  inteira: 'col-sm-9',
  curta: 'col-sm-4'
};

// Anos somados à data de hoje para sugerir a Data Expiração,
// como na tela original (ex.: hoje 24/11/2026 -> 24/11/2028).
const ANOS_EXPIRACAO_PADRAO = 2;

// ---------------------------------------------------------------------
// DATA DE EXPIRAÇÃO PADRÃO
// Retorna a data de hoje + ANOS_EXPIRACAO_PADRAO no formato aaaa-mm-dd,
// que é o formato aceito pelos campos de data.
// ---------------------------------------------------------------------
function dataExpiracaoPadrao() {
  const data = new Date();
  data.setFullYear(data.getFullYear() + ANOS_EXPIRACAO_PADRAO);

  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

// ---------------------------------------------------------------------
// ENVIO DO CADASTRO
// Grava o usuário no banco local de testes pela API (POST /api/usuarios).
// Nenhuma conta é criada no AD e o DBPRD não é consultado.
// ---------------------------------------------------------------------
async function enviarCadastro(dados) {
  // Mantém o loading visível por um instante, como antes.
  await new Promise((resolver) => setTimeout(resolver, ATRASO_CONFIRMACAO_MS));

  // Procura campos obrigatórios vazios (ou preenchidos só com espaços).
  // As listas (select) ficam de fora porque suas opções ainda não foram carregadas.
  const camposVazios = camposCadastroUsuario
    .filter((campo) => campo.obrigatorio && campo.tipo !== 'select')
    .filter((campo) => !String(dados[campo.nome] ?? '').trim())
    .map((campo) => campo.label);

  if (camposVazios.length > 0) {
    return { ok: false, mensagem: `Preencha os campos: ${camposVazios.join(', ')}.` };
  }

  const resposta = await fetch('/api/usuarios', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
    cache: 'no-store'
  });
  const corpo = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    return { ok: false, mensagem: corpo?.erro ?? 'Não foi possível gravar o cadastro.' };
  }
  return { ok: true, mensagem: corpo.mensagem };
}


// ---------------------------------------------------------------------
// CAMPO DO FORMULÁRIO
// Desenha uma linha com o rótulo à esquerda e o campo à direita,
// como na tela original. Também aplica o fade.
// Recebe "campo" (um item de campos.js), "indice" (posição na lista)
// e "valorPadrao" (valor inicial opcional).
// ---------------------------------------------------------------------
function CampoFormulario({ campo, indice, valorPadrao }) {
  // Referência à linha do campo, usada pela animação.
  const linhaRef = useRef(null);

  // id usado para ligar o rótulo (label) ao input.
  const id = `campo-${campo.nome}`;

  // Ao aparecer na tela, inicia o fade com atraso proporcional à posição,
  // fazendo os campos surgirem um após o outro.
  useEffect(
    () => animarFade(linhaRef.current, indice * INTERVALO_ENTRE_CAMPOS_MS),
    [indice]
  );

  return (
    // "row" coloca rótulo e campo na mesma linha; começa invisível (opacity 0) até o fade.
    <div ref={linhaRef} className="row mb-2" style={{ opacity: 0 }}>
      {/* Rótulo à esquerda (3 de 12 colunas); mostra * vermelho se obrigatório */}
      <label className="col-sm-3 col-form-label" htmlFor={id}>
        {campo.label}:
        {campo.obrigatorio && <span className="text-danger"> *</span>}
      </label>

      {/* Área do campo, com largura inteira ou curta */}
      <div className={CLASSE_LARGURA[campo.largura]}>
        {campo.tipo === 'select' ? (
          // Campo de lista. Por enquanto só tem a opção "Selecione...".
          <select id={id} name={campo.nome} className="form-select" defaultValue="">
            <option value="">Selecione...</option>
          </select>
        ) : (
          // Campo de digitação (texto, e-mail, telefone ou data).
          <input
            id={id}
            name={campo.nome}
            type={campo.tipo}
            className="form-control"
            placeholder={campo.placeholder}
            required={campo.obrigatorio}
            defaultValue={valorPadrao}
          />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// TOAST DE RESULTADO
// Aviso no canto superior direito com o resultado do envio.
// Entra deslizando, some sozinho após DURACAO_TOAST_MS ou ao clicar no X.
// "resultado" é { tipo: 'sucesso' | 'erro', mensagem: '...' }.
// "aoFechar" é chamado depois que a animação de saída termina.
// ---------------------------------------------------------------------
function ToastResultado({ resultado, aoFechar }) {
  const toastRef = useRef(null);

  // Evita que o toast seja fechado duas vezes (pelo X e pelo tempo, por exemplo).
  const fechandoRef = useRef(false);

  // Toca a animação de saída e só depois remove o toast da tela.
  async function fechar() {
    if (fechandoRef.current) return;
    fechandoRef.current = true;
    await animarSaidaToast(toastRef.current);
    aoFechar();
  }

  // Ao aparecer: anima a entrada e agenda o fechamento automático.
  useEffect(() => {
    fechandoRef.current = false;
    const cancelarEntrada = animarEntradaToast(toastRef.current);
    const temporizador = setTimeout(fechar, DURACAO_TOAST_MS);

    return () => {
      cancelarEntrada?.();
      clearTimeout(temporizador);
    };
    // Reinicia sempre que chega um novo resultado.
  }, [resultado]);

  const sucesso = resultado.tipo === 'sucesso';

  return (
    // Container fixo no canto superior direito, acima do restante da página.
    <div className="toast-container position-fixed top-0 end-0 p-3" style={{ zIndex: 1090 }}>
      {/* "show" deixa o toast visível; a animação controla a entrada e a saída */}
      <div
        ref={toastRef}
        className={`toast show align-items-center border-0 ${sucesso ? 'text-bg-success' : 'text-bg-danger'}`}
        role={sucesso ? 'status' : 'alert'}
        aria-live={sucesso ? 'polite' : 'assertive'}
      >
        <div className="d-flex">
          <div className="toast-body d-flex gap-2">
            <i className={`bi ${sucesso ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}`} aria-hidden="true" />
            <div>
              <strong>{sucesso ? 'Cadastro confirmado' : 'Não foi possível completar o cadastro, por favor tente novamente'}</strong>
              <div>{resultado.mensagem}</div>
            </div>
          </div>
          {/* Botão X para fechar manualmente */}
          <button type="button" className="btn-close btn-close-white me-2 m-auto" aria-label="Fechar" onClick={fechar} />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
// FORMULÁRIO DE CADASTRO (componente principal)
// Junta os campos, os botões e o status do envio dentro de um Card do AdminLTE.
// ---------------------------------------------------------------------
export default function FormularioCadastro() {
  // Situação do envio:
  //   null                                 -> nada acontecendo
  //   { tipo: 'enviando' }                 -> loading no botão Salvar
  //   { tipo: 'sucesso', mensagem: '...' } -> toast verde
  //   { tipo: 'erro', mensagem: '...' }    -> toast vermelho
  const [status, setStatus] = useState(null);

  // Referência ao botão Salvar, usada pelas animações do botão.
  const botaoSalvarRef = useRef(null);

  // Data Expiração sugerida. É calculada no navegador, após a página abrir,
  // para usar a data de hoje do usuário (e não a data em que o site foi gerado).
  const [expiracaoPadrao, setExpiracaoPadrao] = useState('');
  useEffect(() => setExpiracaoPadrao(dataExpiracaoPadrao()), []);

  // true enquanto o loading está ativo; usado para bloquear o formulário.
  const enviando = status?.tipo === 'enviando';

  // Liga a animação de hover e clique do botão Salvar (design/keyframes/button-save.js).
  useEffect(() => aplicarBotaoSalvar(botaoSalvarRef.current), []);

  // Enquanto envia, ativa o loading do botão (design/keyframes/loading-button.js).
  // Quando "enviando" volta a ser false, o React executa a limpeza e o loading para.
  useEffect(() => {
    if (enviando) return iniciarLoadingBotao(botaoSalvarRef.current);
  }, [enviando]);

  // Executado ao clicar em "Salvar".
  async function salvarCadastro(evento) {
    // Impede o navegador de recarregar a página ao enviar o formulário.
    evento.preventDefault();

    // Lê todos os campos preenchidos e transforma em um objeto { nome: valor }.
    const dados = Object.fromEntries(new FormData(evento.currentTarget));

    // Mostra o loading.
    setStatus({ tipo: 'enviando' });

    try {
      // Envia e, ao terminar, mostra o resultado.
      const resultado = await enviarCadastro(dados);
      setStatus({ tipo: resultado.ok ? 'sucesso' : 'erro', mensagem: resultado.mensagem });
    } catch {
      // Qualquer falha inesperada também vira mensagem de erro.
      setStatus({ tipo: 'erro', mensagem: 'O processo não pode ser concluído, tente novamente.' });
    }
  }

  // Botões do rodapé, alinhados à direita como na tela original.
  const botoes = (
    <div className="d-flex justify-content-end gap-2">
      {/* Salvar: envia o formulário; durante o envio mostra spinner e "Salvando..." */}
      <button ref={botaoSalvarRef} type="submit" form={FORM_ID} className="btn btn-primary" disabled={enviando}>
        {enviando ? (
          <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
        ) : (
          <i className="bi bi-save me-1" aria-hidden="true" />
        )}
        {enviando ? 'Salvando...' : 'Salvar'}
      </button>

      {/* Limpar: volta todos os campos ao valor inicial */}
      <button type="reset" form={FORM_ID} className="btn btn-outline-secondary" disabled={enviando}>
        <i className="bi bi-eraser me-1" aria-hidden="true" />
        Limpar
      </button>

      {/* Cancelar: sai do cadastro e volta para a página inicial */}
      <a href="/" className={`btn btn-outline-danger${enviando ? ' disabled' : ''}`}>
        <i className="bi bi-x-lg me-1" aria-hidden="true" />
        Cancelar
      </a>
    </div>
  );

  return (
    <Card title="Preencha os dados nos campos abaixo para realizar o cadastro" footer={botoes}>
      {/* subtítulo opcional abaixo do título do card */}
      <p className="text-muted mb-4">Observação: Os campos marcados com * são obrigatórios.</p>
      {/* onReset também apaga a mensagem de status ao limpar */}
      <form id={FORM_ID} onSubmit={salvarCadastro} onReset={() => setStatus(null)}>
        {/* fieldset desabilita todos os campos de uma vez durante o envio;
            "border-0 p-0 m-0" remove a borda e o espaçamento padrão dele */}
        <fieldset className="border-0 p-0 m-0" disabled={enviando}>
          {/* Desenha uma linha para cada item de campos.js */}
          {camposCadastroUsuario.map((campo, indice) => (
            <CampoFormulario
              key={campo.nome}
              campo={campo}
              indice={indice}
              valorPadrao={campo.nome === 'ExpirationDate' ? expiracaoPadrao : undefined}
            />
          ))}
        </fieldset>
      </form>

      {/* Toast com o resultado; aparece só depois do envio terminar */}
      {(status?.tipo === 'sucesso' || status?.tipo === 'erro') && (
        <ToastResultado resultado={status} aoFechar={() => setStatus(null)} />
      )}
    </Card>
  );
}
