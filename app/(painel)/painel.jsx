'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import MenuUsuario from '../menu-usuario.jsx';
import { sidebarItems } from '../sidebar.js';

export default function Painel({ usuario, children }) {
  const caminho = usePathname();
  const gaveta = useRef(null);
  const [compacto, recolher] = useState(false);
  const [escuro, mudarTema] = useState(false);
  const titulo = sidebarItems.find(item => item.href === caminho)?.text;
  useEffect(() => {
    const desktop = matchMedia('(min-width: 1024px)');
    const fechar = () => gaveta.current?.close();
    desktop.addEventListener('change', fechar);
    return () => desktop.removeEventListener('change', fechar);
  }, []);

  function menu(movel) {
    return <>
      <div className="marca">
        <img src="/logo-epe.png" alt="EPE" />
        <strong>Active Directory</strong>
        {movel && <button aria-label="Fechar menu" onClick={() => gaveta.current.close()}><i className="bi bi-x-lg" /></button>}
      </div>
      <nav aria-label="Principal">
        <small>Gestão de acesso</small>
        {sidebarItems.map(({ href, icon, text }) =>
          <Link key={href} href={href} prefetch={false} title={text} aria-label={text}
            aria-current={href === caminho ? 'page' : undefined} onClick={() => gaveta.current.close()}>
            <i className={icon} aria-hidden="true" /><span>{text}</span>
          </Link>)}
      </nav>
    </>;
  }

  return <div className={compacto ? 'portal compacto' : 'portal'} data-bs-theme={escuro ? 'dark' : 'light'}>
    <aside className="lateral">{menu(false)}</aside>
    <dialog className="lateral" aria-label="Navegação" ref={gaveta}
      onClick={e => { if (e.clientX >= e.currentTarget.clientWidth) gaveta.current.close(); }}>
      {menu(true)}
    </dialog>
    <div className="area">
      <header className="app-header topo">
        <button className="circulo" aria-label="Alternar menu" onClick={() =>
          matchMedia('(min-width: 1024px)').matches ? recolher(!compacto) : gaveta.current.showModal()}>
          <i className="bi bi-list" />
        </button>
        <button className="circulo ms-auto d-none d-md-grid" aria-label="Alternar tela cheia"
          onClick={async () => {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen?.();
          }}>
          <i className="bi bi-arrows-fullscreen" />
        </button>
        <button className="circulo ms-auto ms-md-0" aria-label="Tema escuro" aria-pressed={escuro} onClick={() => mudarTema(!escuro)}>
          <i className={escuro ? 'bi bi-sun' : 'bi bi-moon'} />
        </button>
        <ul className="navbar-nav"><MenuUsuario usuario={usuario} /></ul>
      </header>
      <main>
        <h1>{titulo}</h1>
        <p className="caminho">Active Directory <span>/</span> {titulo}</p>
        {children}
      </main>
    </div>
  </div>;
}
