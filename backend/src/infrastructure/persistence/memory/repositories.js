import { ConflictError } from '../../../domain/errors.js';

/** Adaptador em memória (desenvolvimento e testes). Mesma interface do adaptador Postgres. */
// anotação: aqui os dados ficam em arrays comuns do JavaScript, dentro da memória RAM.
// vantagem: não precisa instalar banco nenhum. desvantagem: reiniciou o servidor, apagou tudo.
// todas as funções são "async" mesmo sem precisar, pra ficarem iguais às do Postgres (que precisam).
export function createMemoryPersistence() {
  // anotação: o "banco" inteiro. images é um Map (chave = id) porque busca por id é mais rápida assim.
  const state = { users: [], projects: [], images: new Map() };
  // anotação: repositório de USUÁRIOS = funções pra buscar e salvar alunos
  const users = {
    all: async () => state.users,
    count: async () => state.users.length,
    findById: async (id) => state.users.find((u) => u.id === id),
    findByIds: async (ids) => state.users.filter((u) => ids.includes(u.id)),
    findByEmail: async (email) => state.users.find((u) => u.email === email),
    findBySlug: async (slug) => state.users.find((u) => u.slug === slug),
    // anotação: some = "existe algum?" -> true/false
    slugExists: async (slug) => state.users.some((u) => u.slug === slug),
    async add(user) {
      // anotação: imita o UNIQUE do banco: não deixa 2 usuários com o mesmo e-mail
      if (state.users.some((u) => u.email === user.email)) throw new ConflictError('Este e-mail já está cadastrado.');
      state.users.push(user);
    },
    update: async () => {}, // os objetos já são mutados no lugar
    // anotação: (o caso de uso faz Object.assign no próprio objeto que está no array, então já está "salvo")
    // anotação: flatMap junta as listas de habilidades de todos numa lista só
    allSkills: async () => state.users.flatMap((u) => u.skills),
  };
  // anotação: repositório de PROJETOS
  const projects = {
    all: async () => state.projects,
    count: async () => state.projects.length,
    findBySlug: async (slug) => state.projects.find((p) => p.slug === slug),
    slugExists: async (slug) => state.projects.some((p) => p.slug === slug),
    findByAuthor: async (userId) => state.projects.filter((p) => p.authorIds.includes(userId)),
    add: async (project) => { state.projects.push(project); },
    update: async () => {},
    // anotação: "apagar" = criar uma lista nova sem aquele projeto
    remove: async (id) => { state.projects = state.projects.filter((p) => p.id !== id); },
    // anotação: curtir/descurtir. indexOf devolve -1 se não achou.
    // se achou (i >= 0) tira da lista com splice; se não achou, coloca com push.
    async toggleLike(id, userId) {
      const p = state.projects.find((x) => x.id === id), i = p.likes.indexOf(userId);
      if (i >= 0) p.likes.splice(i, 1); else p.likes.push(userId);
    },
    // anotação: conta quantos projetos cada aluno tem -> { idDoAluno: quantidade }
    async countsByAuthor() {
      const out = {};
      for (const p of state.projects) for (const id of p.authorIds) out[id] = (out[id] ?? 0) + 1;
      return out;
    },
    allTags: async () => state.projects.flatMap((p) => p.tags),
  };
  // anotação: repositório de IMAGENS
  const images = {
    add: async (image) => { state.images.set(image.id, image); },
    find: async (id) => state.images.get(id),
    // anotação: meta devolve só id e dono (sem os bytes da imagem)
    meta: async (id) => { const image = state.images.get(id); return image && { id: image.id, ownerId: image.ownerId }; },
    remove: async (id) => { state.images.delete(id); },
  };
  return {
    users, projects, images,
    // anotação: na memória não tem tabela pra criar nem conexão pra abrir/fechar, então essas não fazem nada
    init: async () => {},
    // anotação: reset limpa tudo (usado nos testes)
    reset: async () => { state.users = []; state.projects = []; state.images.clear(); },
    ping: async () => true,
    close: async () => {},
  };
}
