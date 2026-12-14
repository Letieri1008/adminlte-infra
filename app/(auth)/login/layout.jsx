// Contêiner da tela de login. O AdminLTE centraliza o cartão pela classe "login-page",
// mas o AuthLayout só a coloca no <body> depois que a página carrega no navegador, e por
// isso o cartão aparecia por um instante no canto superior esquerdo. Com a classe aqui,
// o servidor já entrega a tela centralizada desde o primeiro desenho.
export default function LoginLayout({ children }) {
  return <div className="login-page bg-body-secondary">{children}</div>;
}
