// anotação: TODAS as rotas (endpoints) da API num lugar só. é o "cardápio" da API.
// cada rota só pega os dados do pedido e chama o caso de uso certo. a regra mesmo fica na application.
// a documentação completa das rotas está em docs/openapi.yaml.
import { Router, reply, binary } from './router.js';

const IMAGE_BODY_LIMIT = 700 * 1024; // data URL base64 de uma imagem de até 450 KB
// anotação: o base64 deixa o arquivo ~33% maior, por isso o limite do corpo é maior que 450 KB.

export function buildRoutes({ auth, projects, community, images, ping }) {
  const r = new Router();
  // anotação: rotas públicas de informação
  r.add('GET', '/', () => ({ service: 'connecthub-api', version: '1.1.0', docs: 'docs/openapi.yaml' }));
  // anotação: health = "está vivo?". o Render usa pra saber se o servidor subiu. também testa o banco (ping).
  r.add('GET', '/api/health', async () => { await ping(); return { status: 'ok' }; });
  r.add('GET', '/api/meta', () => community.meta());

  // anotação: AUTENTICAÇÃO. cadastro responde 201 (Created) em vez de 200.
  r.add('POST', '/api/auth/register', async ({ body }) => reply(201, await auth.register(body)));
  r.add('POST', '/api/auth/login', ({ body }) => auth.login(body));
  // anotação: { auth: true } = precisa estar logado. o server.js barra com 401 antes de chegar aqui.
  r.add('GET', '/api/auth/me', ({ user }) => auth.me(user.id), { auth: true });

  // anotação: PROJETOS. listar e ver são públicos, mas se estiver logado manda o id (user?.id) pra saber o "curtido".
  // user?.id -> se não tem user (visitante), dá undefined em vez de quebrar.
  r.add('GET', '/api/projects', ({ query, user }) => projects.list(query, user?.id));
  r.add('POST', '/api/projects', async ({ body, user }) => reply(201, await projects.create(user.id, body)), { auth: true });
  r.add('GET', '/api/projects/:slug', ({ params, user }) => projects.get(params.slug, user?.id));
  r.add('PUT', '/api/projects/:slug', ({ params, body, user }) => projects.update(user.id, params.slug, body), { auth: true });
  // anotação: 204 = deu certo, mas não tem nada pra devolver
  r.add('DELETE', '/api/projects/:slug', async ({ params, user }) => { await projects.remove(user.id, params.slug); return reply(204); }, { auth: true });
  r.add('POST', '/api/projects/:slug/like', ({ params, user }) => projects.toggleLike(user.id, params.slug), { auth: true });

  // anotação: COMUNIDADE / PERFIL
  r.add('GET', '/api/members', ({ query }) => community.list(query));
  r.add('GET', '/api/members/:slug', ({ params }) => community.get(params.slug));
  r.add('PUT', '/api/profile', ({ body, user }) => community.updateProfile(user.id, body), { auth: true });

  // anotação: IMAGENS. o envio aceita um corpo maior (bodyLimit) que as outras rotas.
  r.add('POST', '/api/images', async ({ body, user }) => reply(201, await images.upload(user.id, body)), { auth: true, bodyLimit: IMAGE_BODY_LIMIT });
  r.add('GET', '/api/images/:id', async ({ params }) => binary(await images.get(params.id)));
  return r;
}
