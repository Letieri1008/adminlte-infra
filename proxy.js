import { NextResponse } from 'next/server';
import { COOKIE_SESSAO, caminhoInternoSeguro, verificarToken } from './lib/sessao.js';

// Primeira barreira: sem sessão válida, páginas vão para o login e a API responde 401.
// As rotas da API e o layout do painel também conferem a sessão (defesa em camadas).
export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const sessao = await verificarToken(request.cookies.get(COOKIE_SESSAO)?.value);

  if (pathname === '/login') {
    // Quem já está logado não precisa ver a tela de login.
    if (!sessao) return NextResponse.next();
    const destino = caminhoInternoSeguro(request.nextUrl.searchParams.get('proxima'));
    return NextResponse.redirect(new URL(destino, request.url));
  }

  if (sessao) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 });
  }

  const destino = new URL('/login', request.url);
  if (pathname !== '/') destino.searchParams.set('proxima', pathname + search);
  return NextResponse.redirect(destino);
}

export const config = {
  // Fora do proxy: login e logout da API, arquivos do Next e imagens públicas.
  matcher: ['/((?!api/auth/|_next/static|_next/image|favicon.ico|logo-epe.png).*)']
};
