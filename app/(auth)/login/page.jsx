import { redirect } from 'next/navigation';
import FormularioLogin from './formulario-login.jsx';
import { usuarioDaSessao } from '../../../lib/sessao-servidor.js';
import { caminhoInternoSeguro } from '../../../lib/sessao.js';

export const metadata = { title: 'Entrar | Active Directory · EPE' };

export default async function LoginPage({ searchParams }) {
  const { proxima } = await searchParams;
  if (await usuarioDaSessao()) redirect(caminhoInternoSeguro(proxima));

  return <main className="acesso" aria-label="Acesso ao Active Directory">
    <div className="acesso-painel">
      <div className="logo-acesso">
        <img src="/logo-epe.png" alt="EPE" />
      </div>
      <section className="credenciais">
        <FormularioLogin proxima={caminhoInternoSeguro(proxima)} />
      </section>
    </div>
  </main>;
}
