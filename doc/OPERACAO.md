# Operação e implantação

## Desenvolvimento

```powershell
npm ci
Copy-Item .env.example .env.local
npm run banco:criar
npm run dev
```

## Verificações

```bash
npm run banco:testar
npm run cadastro:testar
npm run build
```

## Produção

Antes da implantação, a equipe responsável deve provisionar Node.js, configurar `.env.local` fora do repositório com permissões restritas, gerar um `SESSION_SECRET` exclusivo, habilitar HTTPS, validar permissões no SQL Server/AD, definir retenção dos logs e estabelecer monitoramento, backup e rollback.

O destino informado para publicação é `https://github.com/Letieri1008/adminlte-infra.git`. Antes do primeiro `git push`, revise o conteúdo e confirme que nenhum arquivo interno foi incluído.
