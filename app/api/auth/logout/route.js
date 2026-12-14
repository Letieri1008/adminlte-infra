import { cookies } from 'next/headers';
import { origemConfiavel } from '../../../../lib/origem.js';
import { COOKIE_SESSAO } from '../../../../lib/sessao.js';

export const dynamic = 'force-dynamic';

// POST: encerra a sessão apagando o cookie. É POST (e não GET) para que um link
// ou uma pré-carga de página não consigam deslogar o usuário.
export async function POST(request) {
  if (!origemConfiavel(request)) return Response.json({ erro: 'Origem não permitida.' }, { status: 403 });

  (await cookies()).delete(COOKIE_SESSAO);
  // Pede ao navegador que apague cache e armazenamento local deste site (localStorage, IndexedDB...).
  return Response.json({ ok: true }, { headers: { 'Clear-Site-Data': '"cache", "storage"' } });
}
