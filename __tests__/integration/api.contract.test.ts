/**
 * @jest-environment node
 */
/**
 * (O preset do React Native troca o `fetch` global por um mock; `test-fixtures/realFetch` instala o
 * `undici`, o mesmo cliente HTTP real do Node.)
 *
 * Teste de contrato: o cliente do app (`src/api`) contra a API ConnectHub REAL.
 *
 * Roda só quando CONNECTHUB_API_URL está definida (não entra no `npm test` normal):
 *
 *   # no connecthub-backend:  SEED_DEMO=true PORT=3010 npm start
 *   CONNECTHUB_API_URL=http://localhost:3010 npm run test:contract
 *
 * Percorre o fluxo completo do app: meta → login → projetos → upload de foto → publicar →
 * curtir → editar → perfil → contatos → excluir. Use sempre uma API de teste (cria e apaga dados).
 */
import '../../test-fixtures/realFetch';

import { api } from '@/api/connecthub';
import { ApiError, assetUrl, setAuthToken } from '@/api/http';
import { TINY_JPEG } from '../../test-fixtures/tinyJpeg';

// endereço da API de teste vem de uma variável de ambiente
const API = process.env.CONNECTHUB_API_URL;
jest.mock('@/config/env', () => ({
  API_URL: (process.env.CONNECTHUB_API_URL ?? '').replace(/\/+$/, ''),
  REQUEST_TIMEOUT_MS: 70_000,
  SLOW_REQUEST_HINT_MS: 4000,
}));


// se não tiver a variável, pula todos os testes deste arquivo
const suite = API ? describe : describe.skip;
// aumenta o tempo limite porque a API real pode demorar
jest.setTimeout(90_000);

suite(`contrato com a API (${API})`, () => {
  // variáveis compartilhadas entre os testes (um usa o que o anterior criou)
  let slug = '';
  let imageUrl = '';

  // no final limpa o token
  afterAll(() => setAuthToken(null));

  it('health e meta', async () => {
    await expect(api.health()).resolves.toEqual({ status: 'ok' });
    const meta = await api.meta();
    expect(meta.courses).toContain('Desenvolvimento de Sistemas');
    expect(meta.years).toEqual(['1º ano', '2º ano', '3º ano']);
    expect(Array.isArray(meta.tags)).toBe(true);
    expect(Array.isArray(meta.skills)).toBe(true);
  });

  it('login inválido → 401 com mensagem', async () => {
    const err = await api.login({ email: 'lucas@exemplo.com', password: 'errada123' }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(401);
  });

  it('login da demonstração e /auth/me', async () => {
    const session = await api.login({ email: 'lucas@exemplo.com', password: 'connecthub123' });
    expect(session.token).toEqual(expect.any(String));
    expect(session.user.email).toBe('lucas@exemplo.com');
    setAuthToken(session.token);
    const me = await api.me();
    expect(me.id).toBe(session.user.id);
    expect(me).not.toHaveProperty('passwordHash');
  });

  it('lista de projetos tem o formato esperado (sem descrição longa) e filtros funcionam', async () => {
    const all = await api.projects();
    expect(all.length).toBeGreaterThan(0);
    const p = all[0]!;
    expect(p).toEqual(
      expect.objectContaining({ slug: expect.any(String), hue: expect.any(Number), likes: expect.any(Number), liked: expect.any(Boolean) }),
    );
    expect(p.description).toBeUndefined();
    expect(p.authors[0]).not.toHaveProperty('email');

    const featured = await api.projects({ featured: '1' });
    expect(featured.every((x) => x.featured)).toBe(true);
    const byCourse = await api.projects({ course: 'Nutrição' });
    expect(byCourse.every((x) => x.course === 'Nutrição')).toBe(true);
  });

  it('validação do servidor volta campo a campo (usado pelo useForm)', async () => {
    const err = (await api
      .createProject({ title: 'x', subtitle: '', summary: 'curto', description: '', course: '', year: '', tags: '', link: 'ftp://x', image: '' })
      .catch((e: unknown) => e)) as ApiError;
    expect(err.status).toBe(400);
    expect(Object.keys(err.details ?? {})).toEqual(expect.arrayContaining(['title', 'summary', 'course', 'year', 'link']));
  });

  it('upload de imagem (data URL JPEG) e download', async () => {
    const uploaded = await api.uploadImage(TINY_JPEG);
    expect(uploaded.url).toMatch(/^\/api\/images\/[0-9a-f-]{36}$/);
    imageUrl = uploaded.url;
    const res = await fetch(assetUrl(imageUrl)!);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
  });

  it('publicar projeto com foto', async () => {
    const created = await api.createProject({
      title: 'Teste de contrato do app',
      subtitle: 'Criado pelo connecthub-mobile',
      summary: 'Projeto criado automaticamente pelo teste de contrato do aplicativo.',
      description: 'Descrição longa.',
      course: 'Desenvolvimento de Sistemas',
      year: '3º ano',
      tags: 'Mobile, Expo',
      link: 'https://expo.dev',
      image: imageUrl,
    });
    slug = created.slug;
    expect(created.image).toBe(imageUrl);
    expect(created.tags).toEqual(['Mobile', 'Expo']);
    expect(created.description).toBe('Descrição longa.');
    expect(created.liked).toBe(false);
  });

  it('curtir e descurtir', async () => {
    const liked = await api.toggleLike(slug);
    expect(liked).toMatchObject({ liked: true, likes: 1 });
    const unliked = await api.toggleLike(slug);
    expect(unliked).toMatchObject({ liked: false, likes: 0 });
  });

  it('editar mantém o slug e a imagem quando não enviada de novo', async () => {
    const detail = await api.project(slug);
    const updated = await api.updateProject(slug, {
      title: 'Teste de contrato (editado)',
      subtitle: detail.subtitle,
      summary: detail.summary,
      description: detail.description ?? '',
      course: detail.course,
      year: detail.year,
      tags: detail.tags.join(', '),
      link: detail.link,
      image: detail.image,
    });
    expect(updated.slug).toBe(slug);
    expect(updated.title).toBe('Teste de contrato (editado)');
    expect(updated.image).toBe(imageUrl);
  });

  it('perfil: contatos são normalizados pelo servidor e o projeto aparece no perfil público', async () => {
    const me = await api.me();
    const updated = await api.updateProfile({
      bio: me.bio,
      avatar: me.avatar,
      skills: me.skills.join(', '),
      course: me.course,
      year: me.year,
      instagram: '@lucas.teste',
      linkedin: 'https://www.linkedin.com/in/lucas-teste',
      contactEmail: 'contato@exemplo.com',
    });
    expect(updated.instagram).toBe('lucas.teste');
    expect(updated.linkedin).toBe('lucas-teste');

    const pub = await api.member(me.slug);
    expect(pub).not.toHaveProperty('email');
    expect(pub.projects.some((p) => p.slug === slug)).toBe(true);

    const members = await api.members({ q: me.name.split(' ')[0] });
    expect(members.find((m) => m.id === me.id)?.projectCount).toBeGreaterThan(0);
  });

  it('excluir projeto → 404 depois', async () => {
    await expect(api.deleteProject(slug)).resolves.toBeNull();
    const err = (await api.project(slug).catch((e: unknown) => e)) as ApiError;
    expect(err.status).toBe(404);
    // A imagem do projeto excluído também foi apagada pelo servidor.
    const res = await fetch(assetUrl(imageUrl)!);
    expect(res.status).toBe(404);
  });
});
