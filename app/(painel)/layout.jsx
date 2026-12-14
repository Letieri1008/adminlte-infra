import { DashboardLayout } from '@adminlte/react';
import SidebarAnimacao from '../sidebar-animacao.jsx';
import { sidebarItems } from '../sidebar.js';
import MenuUsuario from '../menu-usuario.jsx';
import { exigirSessaoNaPagina } from '../../lib/sessao-servidor.js';

// Layout das telas internas (menu lateral e topo). Sem sessão válida, vai para o login.
export default async function PainelLayout({ children }) {
  const usuario = await exigirSessaoNaPagina();

  return (
    <>
      <SidebarAnimacao />
      {/* logo: imagem em public/logo-epe.png.
          sidebarClass: troca o fundo padrão da sidebar pela cor definida em globals.css (.sidebar-epe). */}
      <DashboardLayout
        menuItems={sidebarItems}
        topbarEnd={<MenuUsuario usuario={usuario} />}
        logo={
          <span className="logo-epe-area">
            <img src="/logo-epe.png" alt="EPE" className="logo-epe" />
            {/* separador entre a imagem e o texto */}
            <span className="logo-epe-separador" />
            <span className="logo-epe-texto">Cadastro de Usuário <br />Active Directory</span>
          </span>
        }
        sidebarClass="sidebar-epe shadow"
        footer={<span className="d-block">Modificado por: Matheus Letieri</span>}
      >
        {children}
      </DashboardLayout>
    </>
  );
}
