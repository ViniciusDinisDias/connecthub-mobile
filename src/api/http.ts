// URL base da API e o tempo limite das requisições
import { API_URL, REQUEST_TIMEOUT_MS } from '@/config/env';
import type { ApiErrorBody } from './types';

/** Erro único da camada HTTP. `status` 0 = sem conexão / tempo esgotado. */
// classe de erro própria, assim as telas sabem o status e a mensagem do erro
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details?: Record<string, string>,
  ) {
    // chama o construtor da classe Error com a mensagem
    super(message);
    this.name = 'ApiError';
  }
}

// função que confere se um erro é do tipo ApiError
export const isApiError = (err: unknown): err is ApiError => err instanceof ApiError;

/**
 * Ponte entre a camada HTTP e a sessão, sem dependência circular:
 * o SessionProvider informa o token atual e o que fazer quando ele deixa de valer.
 */
// token guardado em memória para mandar em toda requisição
let authToken: string | null = null;
// função chamada quando a API responde 401 (não autorizado)
let onUnauthorized: () => void = () => {};
export const setAuthToken = (token: string | null) => {
  authToken = token;
};
export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

/** Endereço absoluto de uma imagem guardada na API ("/api/images/<id>"). */
export const assetUrl = (ref: string | undefined | null): string | undefined =>
  !ref ? undefined : ref.startsWith('/api/') ? `${API_URL}${ref}` : ref;

// métodos HTTP que o app usa
type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

// <T> é um genérico: quem chama diz qual tipo de resposta espera
export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  // sem URL não tem como chamar a API, então já lança o erro
  if (!API_URL) {
    throw new ApiError('A URL da API não foi configurada (EXPO_PUBLIC_API_URL).', 0);
  }
  const token = authToken;
  // AbortController permite cancelar o fetch se demorar demais
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  // faz a requisição de fato
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        // só manda Content-Type se tiver corpo e só manda o token se estiver logado
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  // se o fetch falhar é porque não teve conexão (ou estourou o tempo)
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.', 0);
  } finally {
    // sempre limpa o timer, deu certo ou não
    clearTimeout(timer);
  }

  // 204 significa sem conteúdo; se o JSON vier quebrado uso um objeto vazio
  const data = (response.status === 204 ? null : await response.json().catch(() => ({}))) as (T & ApiErrorBody) | null;

  // response.ok é falso quando o status não está entre 200 e 299
  if (!response.ok) {
    // Token expirado/revogado em rota autenticada: encerra a sessão local.
    if (response.status === 401 && token && token === authToken) onUnauthorized();
    throw new ApiError(data?.error ?? 'Algo deu errado.', response.status, data?.details);
  }
  // deu tudo certo: devolve os dados já com o tipo T
  return data as T;
}
