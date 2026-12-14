'use client';

import { useEffect } from 'react';
import { aplicarHover } from '../design/keyframes/hover.js';

export default function SidebarAnimacao() {
  useEffect(() => {

    // O CSS do AdminLTE só libera a transição nativa da sidebar com "app-loaded" no body.
    // Aguarda dois quadros para não animar o estado inicial da página.
    
    let quadro = requestAnimationFrame(() => {
      quadro = requestAnimationFrame(() => document.body.classList.add('app-loaded'));
    });

    const links = document.querySelectorAll('.app-sidebar .sidebar-menu .nav-link');
    const limpezas = Array.from(links, (link) => aplicarHover(link));

    return () => {
      cancelAnimationFrame(quadro);
      document.body.classList.remove('app-loaded');
      limpezas.forEach((limpar) => limpar?.());
    };
  }, []);

  return null;
}
