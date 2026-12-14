# Segurança e dados sensíveis

## Regras obrigatórias

- Nunca versionar `.env.local`, senhas, tokens, chaves, certificados ou dumps.
- Nunca registrar senhas de usuários ou credenciais do Active Directory.
- Não usar dados reais de colaboradores em testes compartilhados.
- Usar HTTPS em ambientes acessíveis por rede.
- Manter `OPENSEARCH_TLS_REJECT_UNAUTHORIZED=true` em produção.
- Conceder à conta de execução apenas as permissões necessárias.
- Rotacionar imediatamente qualquer segredo exposto.

## Checklist antes do commit

```powershell
git status --short
git check-ignore -v .env.local data/exclusao-teste.sqlite log/exemplo.log
```

O `.gitignore` não remove arquivos já rastreados. Se um segredo já tiver sido publicado, revogue-o, remova o arquivo do índice/histórico conforme o procedimento aprovado e verifique os acessos relacionados.
