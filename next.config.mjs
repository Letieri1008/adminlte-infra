const nextConfig = {
  output: process.env.BUILD_STANDALONE === '1' ? 'standalone' : undefined,
  devIndicators: false,

  // Nenhuma página nem resposta da API pode ficar guardada no cache do navegador:
  // dados de usuários não devem permanecer na máquina depois do uso.
  // Os arquivos estáticos do Next (/_next/static) mantêm o cache próprio deles.
  async headers() {
    return [
      {
        source: '/((?!_next/static|_next/image).*)',
        headers: [{ key: 'Cache-Control', value: 'no-store, max-age=0' }]
      }
    ];
  }
};

export default nextConfig;
