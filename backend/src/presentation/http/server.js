// anotação: o SERVIDOR HTTP. usa o módulo "http" que já vem no Node (sem Express).
// aqui fica tudo que é "coisa de HTTP": ler o corpo, CORS, limite de tentativas, cache, gzip e erros.
import http from 'node:http';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { AppError } from '../../domain/errors.js';

// anotação: promisify transforma uma função de callback numa que devolve Promise (pra poder usar await)
const gzip = promisify(zlib.gzip);
// anotação: corpo de no máximo 100 KB (fora a rota de imagem). evita alguém mandar um JSON gigante e travar o servidor.
const DEFAULT_BODY_LIMIT = 100 * 1024;
// anotação: respostas menores que 1 KB não compensam compactar
const GZIP_MIN_BYTES = 1024;

// anotação: lê o corpo do pedido. no http puro ele chega em pedaços ("chunks"), então vai juntando.
// se passar do limite, recusa com 413 (Payload Too Large) e corta a conexão.
function readJson(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new AppError('Corpo da requisição muito grande.', 413)); req.destroy(); } else chunks.push(c); });
    // anotação: quando terminou de chegar, junta tudo e converte o texto em objeto (JSON.parse)
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString())); } catch { reject(new AppError('JSON inválido.', 400)); }
    });
    req.on('error', reject);
  });
}

// anotação: RATE LIMIT = limite de tentativas. ex.: no máximo 30 logins por minuto por IP.
// protege contra robô tentando adivinhar senha (força bruta).
// hits guarda { contagem, quando zera } pra cada IP.
function rateLimiter(limit, windowMs) {
  const hits = new Map();
  return (key) => {
    const now = Date.now(), entry = hits.get(key);
    // anotação: se o Map crescer demais, limpa tudo (pra não encher a memória)
    if (hits.size > 5000) hits.clear();
    // anotação: primeira vez ou o tempo já passou -> começa a contar de novo
    if (!entry || entry.reset < now) { hits.set(key, { count: 1, reset: now + windowMs }); return true; }
    // anotação: ++ antes soma primeiro e depois compara. passou do limite = false (bloqueia)
    return ++entry.count <= limit;
  };
}

// anotação: descobre o IP de quem chamou. no Render tem um "proxy" na frente,
// então o IP verdadeiro vem no header x-forwarded-for (o primeiro da lista).
const clientIp = (req) => String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress).split(',')[0].trim();
// anotação: ETag "fraco" (W/) = hash do conteúdo da resposta. se o conteúdo não mudou, o hash é o mesmo.
const weakEtag = (buffer) => `W/"${createHash('sha1').update(buffer).digest('base64url').slice(0, 27)}"`;

export function createServer({ router, authenticate, allowedOrigins = ['*'] }) {
  // anotação: 30 tentativas de login/cadastro e 20 envios de foto por minuto, por IP
  const allowAuth = rateLimiter(30, 60_000);
  const allowUpload = rateLimiter(20, 60_000);

  // anotação: CORS = regra do NAVEGADOR que bloqueia um site de chamar a API de outro endereço,
  // a não ser que a API autorize com esses headers. (o app no celular não tem essa restrição, só a versão web.)
  function applyCors(req, res) {
    const origin = req.headers.origin;
    const any = allowedOrigins.includes('*');
    // anotação: se o site não está na lista, não manda os headers -> o navegador bloqueia
    if (!origin || (!any && !allowedOrigins.includes(origin))) return;
    res.setHeader('Access-Control-Allow-Origin', any ? '*' : origin);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    // anotação: o navegador pode guardar essa permissão por 1 dia (86400 segundos)
    res.setHeader('Access-Control-Max-Age', '86400');
    res.setHeader('Vary', 'Origin');
  }

  // anotação: esta função roda a CADA pedido que chega
  return http.createServer(async (req, res) => {
    // anotação: header de segurança: o navegador não fica "adivinhando" o tipo do arquivo
    res.setHeader('X-Content-Type-Options', 'nosniff');
    applyCors(req, res);
    // anotação: OPTIONS = "preflight", o navegador pergunta antes se pode fazer o pedido. responde 204 e pronto.
    if (req.method === 'OPTIONS') return void res.writeHead(204).end();

    // JSON: compressão gzip (listas ficam ~5x menores) e ETag em GET para responder 304 sem reenviar o corpo.
    const sendJson = async (status, body) => {
      const payload = body === undefined ? null : Buffer.from(JSON.stringify(body));
      const headers = { 'Content-Type': 'application/json; charset=utf-8', Vary: 'Accept-Encoding' };
      // anotação: só faz cache de GET que deu certo (200)
      if (req.method === 'GET' && status === 200 && payload) {
        const etag = weakEtag(payload);
        headers.ETag = etag;
        // anotação: no-cache NÃO é "não guarde": é "guarde, mas pergunte antes de usar"
        headers['Cache-Control'] = 'private, no-cache';
        // anotação: o app manda o ETag que já tem (If-None-Match). se for igual, 304 = "usa o que você já tem"
        if (req.headers['if-none-match'] === etag) return void res.writeHead(304, headers).end();
      } else headers['Cache-Control'] = 'no-store';
      let out = payload;
      // anotação: só compacta se for maior que 1 KB e se o cliente aceitar gzip
      if (payload && payload.length > GZIP_MIN_BYTES && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
        out = await gzip(payload);
        headers['Content-Encoding'] = 'gzip';
      }
      headers['Content-Length'] = out ? out.length : 0;
      res.writeHead(status, headers).end(out ?? undefined);
    };

    // Imagens são imutáveis (cada upload tem um id novo): cache de 1 ano no navegador e na CDN.
    // anotação: 31536000 segundos = 365 dias. "immutable" = nem precisa perguntar se mudou.
    const sendBinary = ({ mime, data, etag }) => {
      const headers = {
        'Content-Type': mime, ETag: etag, 'Content-Disposition': 'inline',
        'Cache-Control': 'public, max-age=31536000, immutable', 'Cross-Origin-Resource-Policy': 'cross-origin',
      };
      if (req.headers['if-none-match'] === etag) return void res.writeHead(304, headers).end();
      res.writeHead(200, { ...headers, 'Content-Length': data.length }).end(data);
    };

    // anotação: o "fluxo" de todo pedido, passo a passo:
    try {
      // 1. separa o caminho da query (?q=...). o 'http://localhost' é só uma base pro URL funcionar.
      const url = new URL(req.url, 'http://localhost');
      // 2. acha a rota. se não existe -> 404
      const matched = router.match(req.method, url.pathname);
      if (!matched) throw new AppError('Rota não encontrada.', 404);
      // 3. limite de tentativas no login/cadastro e no envio de fotos -> 429 (Too Many Requests)
      if (url.pathname.startsWith('/api/auth/') && req.method === 'POST' && !allowAuth(clientIp(req))) throw new AppError('Muitas tentativas. Aguarde um minuto.', 429);
      if (url.pathname === '/api/images' && req.method === 'POST' && !allowUpload(clientIp(req))) throw new AppError('Muitos envios. Aguarde um minuto.', 429);
      // 4. descobre quem é o usuário pelo token (ou null)
      const user = await authenticate(req);
      // 5. se a rota exige login e não tem usuário -> 401
      if (matched.route.auth && !user) throw new AppError('Faça login para continuar.', 401);
      // 6. lê o corpo só nos métodos que mandam corpo
      const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readJson(req, matched.route.bodyLimit ?? DEFAULT_BODY_LIMIT) : {};
      // 7. chama a função da rota. Object.fromEntries(url.searchParams) transforma "?a=1&b=2" em { a: '1', b: '2' }
      const result = await matched.route.handler({ params: matched.params, query: Object.fromEntries(url.searchParams), body, user });
      // 8. manda a resposta (imagem ou JSON)
      if (result?.__binary) return sendBinary(result);
      return await sendJson(result?.__reply ? result.status : 200, result?.__reply ? result.body : result);
    } catch (err) {
      // anotação: erros "conhecidos" (AppError) viram { error, details } com o status deles.
      // por isso o app sempre recebe o mesmo formato de erro.
      if (err instanceof AppError) return sendJson(err.status, { error: err.message, details: err.details });
      // anotação: erro inesperado (bug): mostra no terminal pra gente ver, mas pro usuário só manda
      // uma mensagem genérica (nunca mostrar detalhes internos pra fora, é questão de segurança).
      console.error(err);
      sendJson(500, { error: 'Erro interno do servidor.' });
    }
  });
}
