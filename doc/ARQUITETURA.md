# Arquitetura

## Visão geral

A aplicação é um monólito Next.js com componentes React no cliente e rotas de servidor para autenticação e usuários. A sessão é mantida em cookie assinado; a senha é enviada somente ao endpoint de login e encaminhada ao Active Directory para validação.

```text
Navegador
   │ HTTPS
   ▼
Next.js / proxy.js ── cookie HMAC ── Active Directory (LDAPS)
   │
   ├── páginas protegidas do painel
   ├── API de usuários
   └── SQLite local de testes

Integrações planejadas: SQL Server INFRA, PowerShell e OpenSearch.
```

## Fluxos

1. `POST /api/auth/login` valida formato, limita tentativas e faz bind LDAPS.
2. A autorização verifica grupo ou lista permitida.
3. Um cookie assinado é criado sem armazenar a senha.
4. `proxy.js` valida o cookie antes de liberar páginas e APIs internas.
5. A listagem usa `GET /api/usuarios` e, nesta versão, lê o SQLite local.

## Limites conhecidos

- SQLite é apenas para desenvolvimento e testes.
- SQL Server, PowerShell e OpenSearch ainda dependem de configuração, permissões e validação operacional.
- Os testes não devem usar contas, dados ou endpoints produtivos.
