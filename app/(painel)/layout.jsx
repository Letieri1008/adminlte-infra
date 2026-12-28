import { exigirSessaoNaPagina } from '../../lib/sessao-servidor.js';
import Painel from './painel.jsx';

export default async function PainelLayout({ children }) {
  const usuario = await exigirSessaoNaPagina();
  return <Painel usuario={usuario}>{children}</Painel>;
}
