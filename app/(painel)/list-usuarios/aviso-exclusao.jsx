// "use client": o aviso anima a entrada e a saída e some sozinho depois de alguns segundos.
'use client';

import { useEffect, useRef } from 'react';
import { Toast } from '@adminlte/react';
import { animarEntradaToast, animarSaidaToast } from '../../../design/keyframes/toast.js';

// Tempo (em milissegundos) que o aviso fica na tela antes de sair sozinho.
const DURACAO_AVISO_MS = 6000;

// Aviso (toast nativo do AdminLTE) mostrado quando um usuário é excluído.
// "aviso" é { mensagem, autorizadoPor, usuario }. Entra e sai com a mesma animação do cadastro.
export default function AvisoExclusao({ aviso, aoFechar }) {
  const ref = useRef(null);
  // Evita fechar duas vezes (pelo X e pelo tempo, por exemplo).
  const fechandoRef = useRef(false);

  async function fechar() {
    if (fechandoRef.current) return;
    fechandoRef.current = true;
    await animarSaidaToast(ref.current);
    aoFechar();
  }

  useEffect(() => {
    const cancelarEntrada = animarEntradaToast(ref.current);
    const temporizador = setTimeout(fechar, DURACAO_AVISO_MS);
    return () => {
      cancelarEntrada?.();
      clearTimeout(temporizador);
    };
    // O aviso é recriado (key) a cada exclusão, então este efeito roda uma vez por aviso.
  }, []);

  return (
    // Canto superior direito, acima do restante da página. Começa invisível até a animação.
    <div className="toast-container position-fixed top-0 end-0 p-3" style={{ zIndex: 1090 }}>
      <div ref={ref} style={{ opacity: 0 }}>
        {/* autohideMs=0: o tempo é controlado aqui, para a saída ser animada */}
        <Toast show onClose={fechar} theme="success" autohideMs={0}>
          <div className="d-flex gap-2">
            <i className="bi bi-check-circle-fill mt-1" aria-hidden="true" />
            <div>
              <strong>Usuário excluído</strong>
              <div>{aviso.mensagem}</div>
              {aviso.autorizadoPor && <div className="small">Autorizado por {aviso.autorizadoPor}.</div>}
            </div>
          </div>
        </Toast>
      </div>
    </div>
  );
}
