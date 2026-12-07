// anotação: casos de uso dos PROJETOS: listar, ver, criar, editar, excluir e curtir.
import { ForbiddenError, NotFoundError } from '../domain/errors.js';
import { buildProject, parseProject } from '../domain/project.js';
import { uniqueSlugAsync } from '../domain/shared.js';
import { createProjectViewer } from './projectView.js';

export function createProjectUseCases({ projects, users, imageGuard }) {
  const hydrate = createProjectViewer({ users });
  // anotação: função de ajuda pra não repetir "busca e, se não achar, 404" em todo lugar
  const find = async (slug) => {
    const project = await projects.findBySlug(slug);
    if (!project) throw new NotFoundError('Projeto não encontrado.');
    return project;
  };
  // anotação: só quem está na lista de autores pode editar/excluir. senão 403 (proibido).
  // o app também esconde os botões, mas a API confere de novo (nunca confiar só no front!).
  const assertAuthor = (project, userId, action) => {
    if (!project.authorIds.includes(userId)) throw new ForbiddenError(`Apenas autores podem ${action} o projeto.`);
  };

  return {
    // anotação: GET /projects -> lista com filtros. viewerId = quem está vendo (pra saber se ele curtiu cada projeto)
    async list({ q = '', course = '', tag = '', featured = '' } = {}, viewerId) {
      const term = q.trim().toLowerCase();
      return (await hydrate(await projects.all(), viewerId, { brief: true }))
        .filter((p) => !course || p.course === course)
        .filter((p) => !tag || p.tags.includes(tag))
        .filter((p) => !featured || p.featured)
        // anotação: dá pra buscar por título, subtítulo, resumo, curso, tag OU nome de autor
        .filter((p) => !term || [p.title, p.subtitle, p.summary, p.course, ...p.tags, ...p.authors.map((a) => a.name)]
          .join(' ').toLowerCase().includes(term))
        // anotação: mais recentes primeiro (data em ISO dá pra comparar como texto)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    // anotação: GET /projects/:slug -> um projeto completo (com descrição). [0] pega o primeiro da lista.
    async get(slug, viewerId) { return (await hydrate([await find(slug)], viewerId))[0]; },
    // anotação: POST /projects -> publicar
    async create(userId, body) {
      const input = parseProject(body);
      await imageGuard.check(input.image, userId, '', 'image');
      const slug = await uniqueSlugAsync(input.title, (s) => projects.slugExists(s));
      const project = buildProject({ input, authorId: userId, slug });
      await projects.add(project);
      return (await hydrate([project], userId))[0];
    },
    /** Edita os dados do projeto. O slug (endereço) nunca muda, para não quebrar links já compartilhados. */
    // anotação: PUT /projects/:slug
    async update(userId, slug, body) {
      const project = await find(slug);
      assertAuthor(project, userId, 'editar');
      // anotação: passa o project atual pra manter a imagem se o app não mandar o campo
      const input = parseProject(body, project);
      await imageGuard.check(input.image, userId, project.image, 'image');
      const previousImage = project.image;
      Object.assign(project, input);
      await projects.update(project);
      // anotação: se trocou a capa, apaga a antiga
      await imageGuard.discard(previousImage, input.image);
      return (await hydrate([project], userId))[0];
    },
    // anotação: DELETE /projects/:slug -> exclui e apaga a capa junto
    async remove(userId, slug) {
      const project = await find(slug);
      assertAuthor(project, userId, 'excluir');
      await projects.remove(project.id);
      await imageGuard.discard(project.image, '');
    },
    // anotação: POST /projects/:slug/like -> "toggle" = se já curtiu, descurte; se não curtiu, curte.
    // busca de novo depois (find) pra devolver o número de curtidas já atualizado.
    async toggleLike(userId, slug) {
      const project = await find(slug);
      await projects.toggleLike(project.id, userId);
      return (await hydrate([await find(slug)], userId))[0];
    },
  };
}
