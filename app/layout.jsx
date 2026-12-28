import '@adminlte/react/css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@fontsource-variable/inter/index.css';
import './globals.css';
import './portal.css';
import BootstrapBundle from './bootstrap-bundle.jsx';
import SemArmazenamentoLocal from './sem-armazenamento-local.jsx';

export const metadata = {
  title: 'Active Directory | EPE',
  description: 'Cadastro Active Directory'
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <SemArmazenamentoLocal />
        <BootstrapBundle />
        {/* O menu lateral fica em (painel)/layout.jsx; a tela de login não usa menu. */}
        {children}
      </body>
    </html>
  );  
}
