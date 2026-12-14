import { redirect } from 'next/navigation';
import { AuthLayout } from '@adminlte/react';
import FormularioLogin from './formulario-login.jsx';
import { usuarioDaSessao } from '../../../lib/sessao-servidor.js';
import { caminhoInternoSeguro } from '../../../lib/sessao.js';

export const metadata = {
  title: 'Entrar'
};

export default async function LoginPage({ searchParams }) {
  const { proxima } = await searchParams;

  // Quem já tem sessão válida vai direto para o painel.
  if (await usuarioDaSessao()) redirect(caminhoInternoSeguro(proxima));

  return (
    <AuthLayout
      authType="login"
      logo={
        <span className="login-logo-epe">
          <img src="/logo-epe.png" alt="EPE" />
          <span>Sistema de cadastro  Active Directory</span>                      
        </span>
      }
    >
      <FormularioLogin proxima={caminhoInternoSeguro(proxima)} />
    </AuthLayout>
  );
}
