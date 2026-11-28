import { useEffect, useState } from 'react';

/** Atrasa a atualização de um valor (busca digitada) para não disparar uma requisição por tecla. */
export function useDebouncedValue<T>(value: T, delay = 350): T {
  // guarda o valor atrasado
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    // espera o tempo do delay e só então atualiza
    const timer = setTimeout(() => setDebounced(value), delay);
    // se o valor mudar antes, cancela o timer anterior (é isso que faz o debounce)
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
