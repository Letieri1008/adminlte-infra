import TabelaUsuarios from './tabela-usuarios.jsx';

export const metadata = {
  title: 'Lista de Usuários | EPE'
};

// Os usuários são carregados no navegador por /api/usuarios (leitura do banco EPE).
export default function ListUsuariosPage() {
  return (
    <TabelaUsuarios />
  );
}
