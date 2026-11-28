import { api } from '@/api/connecthub';
import { ApiError, assetUrl, setAuthToken, setUnauthorizedHandler } from '@/api/http';
import { applyLike } from '@/hooks/mutations';
import { parseUser } from '@/providers/SessionProvider';

// jest.mock é içado para antes dos imports pelo babel-jest.
jest.mock('@/config/env', () => ({ API_URL: 'https://api.test', REQUEST_TIMEOUT_MS: 1000, SLOW_REQUEST_HINT_MS: 4000 }));


// cria uma resposta falsa do fetch com o status e o corpo que eu quiser
const json = (status: number, body: unknown) =>
  Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) } as Response);

// fetch falso, para não chamar a internet nos testes
const fetchMock = jest.fn();
// antes de cada teste, limpa o mock e o token
beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
  setAuthToken(null);
});

describe('cliente HTTP', () => {
  it('monta a URL com /api, query string e cabeçalho Bearer', async () => {
    setAuthToken('tok123');
    // a próxima chamada do fetch vai responder 200 com lista vazia
    fetchMock.mockReturnValueOnce(json(200, []));
    await api.projects({ q: 'agenda', course: '' });
    // pego a URL e as opções com que o fetch foi chamado
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.test/api/projects?q=agenda');
    expect(init.method).toBe('GET');
    expect(init.headers.Authorization).toBe('Bearer tok123');
    expect(init.headers['Content-Type']).toBeUndefined();
  });

  it('envia JSON no corpo das escritas', async () => {
    fetchMock.mockReturnValueOnce(json(200, { token: 't', user: {} }));
    await api.login({ email: 'a@b.com', password: '12345678' });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body)).toEqual({ email: 'a@b.com', password: '12345678' });
  });

  it('converte o erro padrão da API em ApiError com detalhes por campo', async () => {
    fetchMock.mockReturnValueOnce(json(400, { error: 'Verifique os campos.', details: { title: 'Curto demais.' } }));
    await expect(api.createProject({} as never)).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'Verifique os campos.',
      details: { title: 'Curto demais.' },
    });
  });

  it('falha de rede vira ApiError status 0 com mensagem amigável', async () => {
    // simula falta de internet
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    const err = await api.meta().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(0);
    expect((err as ApiError).message).toMatch(/conectar ao servidor/);
  });

  it('401 com token ativo aciona o encerramento da sessão', async () => {
    const handler = jest.fn();
    setUnauthorizedHandler(handler);
    setAuthToken('expirado');
    fetchMock.mockReturnValueOnce(json(401, { error: 'Faça login para continuar.' }));
    await expect(api.me()).rejects.toMatchObject({ status: 401 });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('401 sem token (login errado) não encerra sessão', async () => {
    const handler = jest.fn();
    setUnauthorizedHandler(handler);
    fetchMock.mockReturnValueOnce(json(401, { error: 'E-mail ou senha incorretos.' }));
    await expect(api.login({ email: 'x', password: 'y' })).rejects.toMatchObject({ status: 401 });
    expect(handler).not.toHaveBeenCalled();
  });

  it('204 devolve null (exclusão)', async () => {
    fetchMock.mockReturnValueOnce(Promise.resolve({ ok: true, status: 204, json: () => Promise.reject() } as unknown as Response));
    await expect(api.deleteProject('x')).resolves.toBeNull();
  });

  it('codifica o slug no caminho', async () => {
    fetchMock.mockReturnValueOnce(json(200, {}));
    await api.project('a b/c');
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.test/api/projects/a%20b%2Fc');
  });

  it('assetUrl completa referências da API e mantém URLs absolutas', () => {
    expect(assetUrl('/api/images/123')).toBe('https://api.test/api/images/123');
    expect(assetUrl('https://cdn.x/y.png')).toBe('https://cdn.x/y.png');
    expect(assetUrl('')).toBeUndefined();
  });
});

// testes da função pura que inverte a curtida
describe('curtida otimista', () => {
  it('alterna curtida e ajusta a contagem só no projeto certo', () => {
    const p = { slug: 'a', liked: false, likes: 3 };
    expect(applyLike(p, 'a')).toEqual({ slug: 'a', liked: true, likes: 4 });
    expect(applyLike({ ...p, liked: true }, 'a')).toEqual({ slug: 'a', liked: false, likes: 2 });
    expect(applyLike(p, 'b')).toBe(p);
    expect(applyLike({ slug: 'a', liked: true, likes: 0 }, 'a').likes).toBe(0);
  });
});

// testes da leitura do usuário salvo
describe('sessão salva', () => {
  it('descarta cópia local corrompida', () => {
    expect(parseUser(null)).toBeNull();
    expect(parseUser('{quebrado')).toBeNull();
    expect(parseUser('{"foo":1}')).toBeNull();
    expect(parseUser('{"id":"1","name":"Ana"}')).toEqual({ id: '1', name: 'Ana' });
  });
});
