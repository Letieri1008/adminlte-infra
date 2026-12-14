import { AppContent } from '@adminlte/react';
import TabelaUsuarios from './tabela-usuarios.jsx';

export const metadata = {
  title: ' '
};

// Os usuários são carregados no navegador por /api/usuarios (leitura do banco EPE).
export default function ListUsuariosPage() {
  return (
    <AppContent title= " " >
      <TabelaUsuarios />
    </AppContent>
  );
}
