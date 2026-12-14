# AdminLTE Infra

<div align="center">

<table>
  <tr>
    <td bgcolor="#102a43" align="center">
      <img src="public/logo-epe.png" alt="EPE" width="260" />
    </td>
  </tr>
</table>

### Empresa de Pesquisa Energética — EPE

**Projeto institucional da EPE para apoio à administração da infraestrutura de usuários.**

</div>

<div align="center">

![AdminLTE Infra](https://img.shields.io/badge/AdminLTE%20Infra-gest%C3%A3o%20de%20usu%C3%A1rios-0d6efd?style=for-the-badge&logo=react&logoColor=white)

**Painel web para autenticação no Active Directory e gestão do ciclo de usuários da infraestrutura.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111827)](https://react.dev/)
[![AdminLTE](https://img.shields.io/badge/AdminLTE-React-0d6efd?style=flat-square&logo=bootstrap&logoColor=white)](https://adminlte.io/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=flat-square&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Node.js](https://img.shields.io/badge/Node.js-runtime-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![LDAP](https://img.shields.io/badge/LDAP-Active%20Directory-0078D4?style=flat-square&logo=microsoft&logoColor=white)](https://learn.microsoft.com/windows-server/identity/ad-ds/)
[![OpenSearch](https://img.shields.io/badge/OpenSearch-logs-005EB8?style=flat-square&logo=opensearch&logoColor=white)](https://opensearch.org/)

</div>

## Escopo inicial

## Instituição responsável

Este repositório pertence ao contexto institucional da **Empresa de Pesquisa Energética (EPE)** e reúne a base técnica do painel AdminLTE Infra. O sistema foi concebido para apoiar processos internos de identidade, cadastro e administração de usuários, respeitando as políticas de segurança, acesso e publicação da EPE.

O projeto entrega a base de um painel interno para apoiar a administração de usuários:

| Área | Entrega inicial | Situação |
| --- | --- | --- |
| Acesso | Login via LDAPS, sessão assinada e proteção de rotas | ✅ Disponível |
| Autorização | Restrição por grupo do AD ou lista de logins | ✅ Disponível |
| Cadastro | Formulário estruturado e validações de interface | 🧪 Simulação |
| Usuários | Listagem, busca, filtro e paginação | ✅ Banco local de testes |
| Exclusão | Solicitação, confirmação e rejeição auditáveis | 🧪 Simulação |
| Integração corporativa | SQL Server, PowerShell e OpenSearch | 🚧 Planejada |

> A versão atual é segura para desenvolvimento e homologação. Operações reais de criação e exclusão no AD/SQL Server ainda não são executadas pela aplicação.

## Stack visual

<div align="center">

<a href="https://nextjs.org/"><img src="https://cdn.simpleicons.org/nextdotjs/000000" width="42" alt="Next.js" /></a>&nbsp;&nbsp;
<a href="https://react.dev/"><img src="https://cdn.simpleicons.org/react/61DAFB" width="42" alt="React" /></a>&nbsp;&nbsp;
<a href="https://adminlte.io/"><img src="https://cdn.simpleicons.org/bootstrap/7952B3" width="42" alt="AdminLTE/Bootstrap" /></a>&nbsp;&nbsp;
<a href="https://nodejs.org/"><img src="https://cdn.simpleicons.org/nodedotjs/339933" width="42" alt="Node.js" /></a>&nbsp;&nbsp;
<a href="https://opensearch.org/"><img src="https://cdn.simpleicons.org/opensearch/005EB8" width="42" alt="OpenSearch" /></a>

</div>

## Como executar

### Requisitos

- Node.js e npm;
- conectividade LDAPS para autenticação real;
- PowerShell 7, módulos `SqlServer` e `ActiveDirectory` apenas para a futura integração de produção.

### Desenvolvimento

```bash
npm install
```

No Windows, copie o modelo de configuração:

```powershell
Copy-Item .env.example .env.local
npm run dev
```

Acesse `http://127.0.0.1:3000`.

### Banco de testes

```bash
npm run banco:criar
npm run banco:testar
npm run cadastro:testar
```

### Build de produção

```bash
npm run build
npm start
```

## Estrutura do projeto

```text
app/                 páginas, layouts e rotas HTTP do Next.js
lib/                 autenticação, sessão, autorização e persistência
proxy.js             proteção das rotas internas
design/              animações e decisões visuais
public/              assets públicos da aplicação
doc/                 arquitetura, segurança e operação
scripts/             ferramentas locais de teste (não versionadas)
```

## Segurança

- As senhas do AD não são armazenadas nem registradas.
- A sessão usa cookie assinado com HMAC.
- `.env.local`, bancos, logs, certificados, chaves, scripts operacionais e documentos internos estão protegidos pelo `.gitignore`.
- Em produção, use HTTPS e `COOKIE_SECURE=true`.
- Gere um segredo exclusivo por ambiente:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"
```

## Documentação

- [Arquitetura e fluxos](doc/ARQUITETURA.md)
- [Segurança e dados sensíveis](doc/SEGURANCA.md)
- [Operação e implantação](doc/OPERACAO.md)

## Status do projeto

**Fase:** escopo inicial / homologação técnica.

**Próximos marcos:** integrar o cadastro ao SQL Server e aos scripts PowerShell, concluir as operações no AD, configurar auditoria no OpenSearch e estabelecer pipeline de testes e implantação.

## Licença

Projeto interno. Regras de distribuição e licenciamento devem ser definidas pela organização.
