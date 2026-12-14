import 'server-only';

// Decide quem, entre as contas do AD que conseguiram entrar, pode usar o painel.
//
// Regra final: ser membro do grupo AUTH_GRUPO_AD no Active Directory (padrão: !INFRA),
// verificada em lib/auth-ad.js.
//
// MODO TESTE: se AUTH_LOGINS_PERMITIDOS tiver logins (separados por vírgula), só eles entram
// e o grupo é ignorado. Serve para testes locais com uma conta específica.
// Para usar a regra do grupo, deixe AUTH_LOGINS_PERMITIDOS vazio.
export async function usuarioPodeAcessar(usuario) {
  const permitidos = (process.env.AUTH_LOGINS_PERMITIDOS ?? '')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (permitidos.length > 0) return permitidos.includes(usuario.login.toLowerCase());
  return usuario.membroDoGrupo === true;
}
