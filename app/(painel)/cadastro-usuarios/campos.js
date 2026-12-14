// =====================================================================
// CAMPOS DO CADASTRO DE USUÁRIO
// Lista de campos exibidos no formulário, na mesma ordem da tela
// original do New-EpeAdUser. Baseada em json_convert/New-EpeAdUser.json.
//
// Para adicionar, remover ou reordenar um campo, altere apenas esta lista.
//
// Propriedades de cada campo:
//   nome         -> nome enviado com os dados (igual ao JSON do script)
//   label        -> texto exibido à esquerda do campo
//   tipo         -> 'text', 'email', 'tel', 'date' ou 'select' (lista)
//   obrigatorio  -> true mostra o asterisco (*) e exige o preenchimento
//   largura      -> 'inteira' ocupa toda a linha; 'curta' ocupa parte dela
//   placeholder  -> (opcional) texto de exemplo dentro do campo
// =====================================================================

export const camposCadastroUsuario = [
  { nome: 'FullName',       label: 'Nome Completo',         tipo: 'text',   obrigatorio: true,  largura: 'inteira' },
  { nome: 'JobTitleId',     label: 'Título',                tipo: 'text',   obrigatorio: true,  largura: 'inteira' },
  { nome: 'OU',             label: 'OU',                    tipo: 'text',   obrigatorio: true,  largura: 'inteira' },
  { nome: 'Department',     label: 'Departamento',          tipo: 'text',   obrigatorio: false, largura: 'curta' },
  { nome: 'Company',        label: 'Empresa',               tipo: 'text',   obrigatorio: true,  largura: 'inteira' },
  { nome: 'WorkstationId',  label: 'Posto de Trabalho',     tipo: 'text',   obrigatorio: true,  largura: 'curta' },
  { nome: 'Matricula',      label: 'Matrícula',             tipo: 'text',   obrigatorio: false, largura: 'curta',   placeholder: '99/9999' },
  { nome: 'CPF',            label: 'CPF',                   tipo: 'text',   obrigatorio: true,  largura: 'curta',   placeholder: 'Somente números' },
  { nome: 'BirthDate',      label: 'Data de Nascimento',    tipo: 'date',   obrigatorio: true,  largura: 'curta' },
  { nome: 'PrivateEmail',   label: 'E-mail Particular',     tipo: 'email',  obrigatorio: true,  largura: 'curta' },
  { nome: 'Mobile',         label: 'Número do Celular',     tipo: 'tel',    obrigatorio: true,  largura: 'curta',   placeholder: '99 99999-9999' },
  { nome: 'OwnComputers',   label: 'Computadores Próprios', tipo: 'text',   obrigatorio: true,  largura: 'inteira', placeholder: 'Separados por vírgula' },
  { nome: 'ExpirationDate', label: 'Data Expiração',        tipo: 'date',   obrigatorio: false, largura: 'curta' }
];
