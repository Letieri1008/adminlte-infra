# AdminLTE Infra no Podman

No Windows, instale o WSL em PowerShell como administrador com
`wsl --install --no-distribution`. Reinicie se solicitado e confira
`wsl --version` (2.5.1 ou superior). No PowerShell normal, execute
`podman machine init --now` na primeira vez ou `podman machine start`
se a máquina já existir e estiver parada.

Na raiz do projeto, use um arquivo .env.local exclusivo para testes.
Defina SESSION_SECRET aleatório com pelo menos 32 caracteres e
COOKIE_SECURE=false apenas para HTTP local. Consulte .env.example para
configurar o AD de homologação e a autorização. Não use credenciais reais
de produção. O banco de testes não acompanha a imagem.

Execute os comandos abaixo com a porta 3000 livre. Para testar em paralelo
com o servidor Node local, use 127.0.0.1:3001:3000 e consulte a porta 3001.

```powershell
podman build --format docker --pull=always -t localhost/adminlte-infra:v1 .
podman run -d --name adminlte-v1 --cap-drop=ALL --security-opt=no-new-privileges --env-file .env.local -p 127.0.0.1:3000:3000 localhost/adminlte-infra:v1
podman healthcheck run adminlte-v1
curl.exe -I http://localhost:3000/login
```

Os dados locais do contêiner são descartáveis. Para manter o SQLite,
adicione `-v adminlte-teste:/app/data:U` antes do nome da imagem, usando
um volume dedicado. Use somente dados sintéticos. O ambiente Linux não
inclui PowerShell nem scripts corporativos do Windows.

Para atualizar, gere uma nova tag, valide em outra porta com dados isolados
e preserve a imagem anterior para reversão. Antes de publicar, valide as
integrações, configure HTTPS, COOKIE_SECURE=true, segredos próprios do
ambiente e certificados montados somente para leitura.
