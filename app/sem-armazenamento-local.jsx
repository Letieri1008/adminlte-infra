// "use client": precisa rodar no navegador, antes dos componentes do AdminLTE.
'use client';

import { useEffect } from 'react';

// Política de segurança: o painel não guarda dados no navegador.
// A biblioteca AdminLTE grava a preferência de tema ("lte-theme") no localStorage a cada
// abertura e não oferece opção para desligar isso. Por isso as gravações são descartadas
// aqui, ainda na carga do módulo (antes de qualquer efeito da biblioteca), e o que já
// tivesse sido gravado em visitas anteriores é apagado. O tema continua funcionando durante
// a visita, só não é lembrado na próxima.
function bloquearGravacaoLocal() {
  try {
    if (typeof window === 'undefined' || window.__semArmazenamentoLocal) return;
    window.__semArmazenamentoLocal = true;

    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (chave, valor) {
      if (this === window.localStorage) return;
      return original.call(this, chave, valor);
    };

    window.localStorage.clear();
  } catch {
    // Navegador com armazenamento bloqueado: não há o que bloquear.
  }
}

bloquearGravacaoLocal();

export default function SemArmazenamentoLocal() {
  // Reforço depois da hidratação, caso algo tenha escrito antes do bloqueio.
  useEffect(() => {
    try {
      window.localStorage.clear();
    } catch {}
  }, []);

  return null;
}
