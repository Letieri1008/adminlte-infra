// "use client": o logout é feito pelo navegador assim que a página abre.
'use client';

import { useEffect } from 'react';
import { encerrarSessao } from '../../encerrar-sessao.js';

// Destino do item "Sair" do menu lateral. É uma página (e não um link de logout)
// para que a pré-carga do link pelo Next não encerre a sessão sem o clique.
export default function SairPage() {
  useEffect(() => {
    encerrarSessao();
  }, []);

  return (
    <p className="text-center text-secondary p-5">
      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      Saindo...
    </p>
  );
}
