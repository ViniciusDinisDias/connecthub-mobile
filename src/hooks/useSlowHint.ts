import { useEffect, useState } from 'react';

import { SLOW_REQUEST_HINT_MS } from '@/config/env';

/**
 * Vira `true` depois de `delay` ms montado — usado pelo LoadingState para avisar
 * que o servidor gratuito pode estar "acordando". Cada carregamento monta um LoadingState novo,
 * então o contador recomeça sozinho.
 */
export function useSlowHint(delay = SLOW_REQUEST_HINT_MS): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    // depois do tempo do delay marca como lento
    const timer = setTimeout(() => setSlow(true), delay);
    // se a tela sair antes, cancela o timer
    return () => clearTimeout(timer);
  }, [delay]);
  return slow;
}
