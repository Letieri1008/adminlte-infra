import 'server-only';
import { Client, InvalidCredentialsError } from 'ldapts';
import tls from 'node:tls';
import { readFileSync } from 'node:fs';

// Resultado da autenticação, para a rota decidir a resposta sem expor detalhes ao navegador.
export class FalhaDeAutenticacao extends Error {
  constructor(motivo, mensagem) {
    super(mensagem);
    this.motivo = motivo; // 'credenciais' | 'indisponivel'
  }
}

// Só letras, números, ponto, hífen e sublinhado: o login nunca vira filtro ou DN com caracteres especiais.
export const FORMATO_LOGIN = /^[A-Za-z0-9._-]{1,64}$/;

function configuracao() {
  const env = process.env;
  return {
    url: env.AD_LDAP_URL || 'ldaps://svr-dc4.epe.lan:636',
    dominio: env.AD_NETBIOS_DOMAIN || 'EPE-EC',
    baseDn: env.AD_BASE_DN || 'DC=epe,DC=lan',
    caminhoCa: env.AD_LDAP_CA_PATH || '',
    grupoDeAcesso: env.AUTH_GRUPO_AD ?? '!INFRA'
  };
}

// Escapa os caracteres especiais de valores usados em filtros LDAP (RFC 4515).
const escaparFiltro = (valor) =>
  String(valor).replace(/[\\*()\0]/g, (c) => `\\${c.charCodeAt(0).toString(16).padStart(2, '0')}`);

// Autoridades certificadoras: as do Node, as do Windows (certificado interno do domínio)
// e, se informado, um arquivo .pem extra.
function autoridadesCertificadoras(caminhoCa) {
  const lista = [...tls.getCACertificates('default'), ...tls.getCACertificates('system')];
  if (caminhoCa) lista.push(readFileSync(caminhoCa, 'utf8'));
  return lista;
}

const primeiro = (valor) => (Array.isArray(valor) ? String(valor[0] ?? '') : String(valor ?? ''));

// Valida login e senha no Active Directory (bind LDAPS) e devolve { login, nome, departamento }.
export async function autenticarNoAd(login, senha) {
  // Bind com senha vazia é aceito pelo LDAP como anônimo; nunca pode chegar ao servidor.
  if (!FORMATO_LOGIN.test(login) || typeof senha !== 'string' || senha.length === 0 || senha.length > 256) {
    throw new FalhaDeAutenticacao('credenciais', 'Login ou senha inválidos.');
  }

  const config = configuracao();
  const cliente = new Client({
    url: config.url,
    timeout: 10_000,
    connectTimeout: 10_000,
    tlsOptions: { ca: autoridadesCertificadoras(config.caminhoCa) }
  });

  try {
    await cliente.bind(`${config.dominio}\\${login}`, senha);

    // O próprio usuário, já autenticado, lê o nome de exibição e o departamento.
    const { searchEntries } = await cliente.search(config.baseDn, {
      scope: 'sub',
      filter: `(&(objectCategory=person)(objectClass=user)(sAMAccountName=${login}))`,
      attributes: ['sAMAccountName', 'displayName', 'department'],
      sizeLimit: 1
    });
    const entrada = searchEntries[0];

    // Pertencimento ao grupo de acesso, inclusive por grupos aninhados (regra 1.2.840.113556.1.4.1941).
    let membroDoGrupo = false;
    if (config.grupoDeAcesso) {
      const { searchEntries: grupos } = await cliente.search(config.baseDn, {
        scope: 'sub',
        filter: `(&(objectCategory=group)(sAMAccountName=${escaparFiltro(config.grupoDeAcesso)}))`,
        attributes: ['distinguishedName'],
        sizeLimit: 1
      });
      const dnDoGrupo = primeiro(grupos[0]?.distinguishedName);
      if (dnDoGrupo) {
        const { searchEntries: membros } = await cliente.search(config.baseDn, {
          scope: 'sub',
          filter: `(&(objectCategory=person)(objectClass=user)(sAMAccountName=${login})(memberOf:1.2.840.113556.1.4.1941:=${escaparFiltro(dnDoGrupo)}))`,
          attributes: ['sAMAccountName'],
          sizeLimit: 1
        });
        membroDoGrupo = membros.length > 0;
      }
    }

    return {
      login: primeiro(entrada?.sAMAccountName) || login,
      nome: primeiro(entrada?.displayName) || login,
      departamento: primeiro(entrada?.department),
      membroDoGrupo
    };
  } catch (erro) {
    // Código LDAP 49 = senha errada, conta bloqueada, desabilitada ou expirada.
    if (erro instanceof InvalidCredentialsError || erro?.code === 49) {
      throw new FalhaDeAutenticacao('credenciais', 'Login ou senha inválidos.');
    }
    console.error('[auth] Falha ao consultar o Active Directory:', erro?.message ?? erro);
    throw new FalhaDeAutenticacao('indisponivel', 'Active Directory indisponível.');
  } finally {
    await cliente.unbind().catch(() => {});
  }
}
