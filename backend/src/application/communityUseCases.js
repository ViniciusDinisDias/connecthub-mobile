// anotação: casos de uso da COMUNIDADE: lista de alunos, perfil de um aluno, editar meu perfil e os "meta dados".
import { NotFoundError } from '../domain/errors.js';
import { parseProfile, toPublicUser, toSelf } from '../domain/user.js';
import { COURSES, YEARS } from '../domain/shared.js';
import { createProjectViewer } from './projectView.js';

export function createCommunityUseCases({ users, projects, imageGuard }) {
  // anotação: hydrate = completa os projetos com os dados dos autores (ver projectView.js)
  const hydrate = createProjectViewer({ users });
  // anotação: tira repetidos e ordena em ordem alfabética do português (localeCompare 'pt-BR' sabe lidar com acento)
  const uniq = (list) => [...new Set(list)].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return {
    // anotação: GET /members?q=...&course=...&skill=... (busca e filtros da tela Comunidade)
    async list({ q = '', course = '', skill = '' } = {}) {
      const term = q.trim().toLowerCase();
      // anotação: { idDoAluno: quantidadeDeProjetos } numa consulta só, pra não ir no banco uma vez por aluno
      const counts = await projects.countsByAuthor();
      // anotação: cada filter só filtra se o filtro foi preenchido ("!course ||" = se vazio, deixa passar)
      return (await users.all()).map(toPublicUser)
        .filter((u) => !course || u.course === course)
        .filter((u) => !skill || u.skills.includes(skill))
        // anotação: a busca junta nome, curso, bio e habilidades num textão e procura o termo dentro
        .filter((u) => !term || [u.name, u.course, u.bio, ...u.skills].join(' ').toLowerCase().includes(term))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
        .map((u) => ({ ...u, projectCount: counts[u.id] ?? 0 }));
    },
    // anotação: GET /members/:slug -> perfil público com os projetos do aluno
    async get(slug) {
      const user = await users.findBySlug(slug);
      if (!user) throw new NotFoundError('Membro não encontrado.');
      // anotação: brief: true = versão resumida (sem a descrição longa). ordena do mais novo pro mais antigo.
      const authored = (await hydrate(await projects.findByAuthor(user.id), undefined, { brief: true }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return { ...toPublicUser(user), projects: authored };
    },
    // anotação: PUT /profile -> editar o próprio perfil
    async updateProfile(userId, body) {
      const user = await users.findById(userId);
      const data = parseProfile(body, user);
      // anotação: confere se a foto nova foi enviada por ESTE usuário (não dá pra usar a foto dos outros)
      await imageGuard.check(data.avatar, userId, user.avatar, 'avatar');
      // anotação: guarda a foto antiga antes de sobrescrever, pra apagar ela depois
      const previousAvatar = user.avatar;
      // anotação: Object.assign copia os campos novos pra dentro do objeto user
      Object.assign(user, data);
      await users.update(user);
      // anotação: só apaga a foto antiga DEPOIS de salvar (se der erro no meio, não perde a foto)
      await imageGuard.discard(previousAvatar, data.avatar);
      return toSelf(user);
    },
    // anotação: GET /meta -> listas pros filtros e formulários do app (cursos, anos, tags e habilidades que existem)
    async meta() {
      return { courses: COURSES, years: YEARS, tags: uniq(await projects.allTags()), skills: uniq(await users.allSkills()) };
    },
  };
}
