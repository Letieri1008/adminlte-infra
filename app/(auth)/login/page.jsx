import { redirect } from 'next/navigation';
import FormularioLogin from './formulario-login.jsx';
import { usuarioDaSessao } from '../../../lib/sessao-servidor.js';
import { caminhoInternoSeguro } from '../../../lib/sessao.js';

export const metadata = { title: 'Entrar | Active Directory · EPE' };

export default async function LoginPage({ searchParams }) {
  const { proxima } = await searchParams;
  if (await usuarioDaSessao()) redirect(caminhoInternoSeguro(proxima));

  return <main className="acesso">
    <div className="acesso-painel">
      <section className="identidade">
        <img src="/logo-epe.png" alt="EPE" />
        <div className="rede" aria-hidden="true">
          <svg viewBox="0 0 300 180" fill="none">
            <g stroke="#90baff" strokeOpacity=".55" strokeDasharray="4 4">
              <path d="M33 90H267M90 31L210 149M90 149L210 31" />
              <ellipse cx="150" cy="90" rx="117" ry="78" />
            </g>
            <circle cx="150" cy="90" r="51" stroke="#82acff" strokeOpacity=".3" />
            <circle cx="150" cy="90" r="40" fill="#4680ff" />
            {[[33,90],[267,90],[90,31],[210,149],[90,149],[210,31]].map(([x,y]) =>
              <g key={x+'-'+y}><circle cx={x} cy={y} r="11" fill="#365271" /><circle cx={x} cy={y} r="5" fill="#95c8ff" /></g>)}
          </svg>
          <i className="bi bi-shield-lock" />
        </div>
        <div><small>Gestão de usuários</small><h1>Active Directory</h1></div>
      </section>
      <section className="credenciais">
        <FormularioLogin proxima={caminhoInternoSeguro(proxima)} />
      </section>
    </div>
  </main>;
}
