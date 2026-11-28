import { useCallback, useState } from 'react';

import { isApiError } from '@/api/http';

/**
 * Estado de formulário + tratamento de erros da API — o `bindForm()` do site, em forma de hook.
 *
 * - `values` / `set(campo)`: valores controlados.
 * - `submit(fn)`: roda `fn(values)`; se a API responder `{ error, details }`, preenche
 *   `fieldErrors` (mensagem embaixo de cada campo) e `formError` (alerta no topo).
 * - Editar um campo apaga o erro daquele campo.
 */
export function useForm<T extends { [K in keyof T]: string }>(initial: T) {
  // valores dos campos
  const [values, setValues] = useState<T>(initial);
  // erro de cada campo (ex: "email": "já cadastrado")
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof T, string>>>({});
  // erro geral do formulário
  const [formError, setFormError] = useState<string | null>(null);
  // true enquanto está enviando, para desabilitar o botão
  const [submitting, setSubmitting] = useState(false);

  // set("nome") devolve uma função que atualiza só aquele campo
  const set = useCallback(
    (name: keyof T) => (value: string) => {
      setValues((prev) => ({ ...prev, [name]: value }));
      // ao digitar, some o erro daquele campo
      setFieldErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    },
    [],
  );

  // volta o formulário para novos valores e limpa os erros
  const reset = useCallback((next: T) => {
    setValues(next);
    setFieldErrors({});
    setFormError(null);
  }, []);

  // envia o formulário chamando a função que a tela passar
  const submit = useCallback(
    async (handler: (values: T) => Promise<void>) => {
      // evita enviar duas vezes seguidas
      if (submitting) return;
      setSubmitting(true);
      setFormError(null);
      setFieldErrors({});
      try {
        await handler(values);
      } catch (err) {
        // se a API mandou erros por campo, mostro eles embaixo de cada campo
        if (isApiError(err) && err.details) setFieldErrors(err.details as Partial<Record<keyof T, string>>);
        setFormError(err instanceof Error ? err.message : 'Algo deu errado.');
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, values],
  );

  return { values, set, reset, submit, submitting, fieldErrors, formError };
}
