// useMutation é do React Query e serve para ações que alteram dados (POST, PUT, DELETE)
import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { api } from '@/api/connecthub';
import type { LoginInput, MemberDetail, ProfileInput, Project, ProjectInput, RegistrationInput } from '@/api/types';
import { useSession } from '@/providers/SessionProvider';
import { queryKeys } from './queries';

/**
 * Escritas na API. Regra geral (a mesma do site): toda escrita invalida o cache,
 * porque curtidas, projetos e perfil aparecem em várias listas ao mesmo tempo.
 */
const invalidateAll = (client: QueryClient) => client.invalidateQueries();

// hook de login: chama a API e, se der certo, salva a sessão
export function useLogin() {
  const { signIn } = useSession();
  return useMutation({ mutationFn: (input: LoginInput) => api.login(input), onSuccess: signIn });
}

// cadastro funciona igual ao login, só muda a rota
export function useRegister() {
  const { signIn } = useSession();
  return useMutation({ mutationFn: (input: RegistrationInput) => api.register(input), onSuccess: signIn });
}

// cria um projeto, já coloca ele no cache e atualiza as listas
export function useCreateProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) => api.createProject(input),
    onSuccess: (project) => {
      client.setQueryData(queryKeys.project(project.slug), project);
      return invalidateAll(client);
    },
  });
}

// edita um projeto existente pelo slug
export function useUpdateProject(slug: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) => api.updateProject(slug, input),
    onSuccess: (project) => {
      client.setQueryData(queryKeys.project(slug), project);
      return invalidateAll(client);
    },
  });
}

// apaga o projeto e remove ele do cache
export function useDeleteProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (slug: string) => api.deleteProject(slug),
    onSuccess: (_data, slug) => {
      client.removeQueries({ queryKey: queryKeys.project(slug) });
      return invalidateAll(client);
    },
  });
}

// salva o perfil e atualiza o usuário guardado na sessão
export function useUpdateProfile() {
  const client = useQueryClient();
  const { setUser } = useSession();
  return useMutation({
    mutationFn: (input: ProfileInput) => api.updateProfile(input),
    onSuccess: (user) => {
      setUser(user);
      return invalidateAll(client);
    },
  });
}

// só envia a imagem, sem mexer no cache
export function useUploadImage() {
  return useMutation({ mutationFn: (dataUrl: string) => api.uploadImage(dataUrl) });
}

/** Aplica a curtida otimista a um projeto (função pura, testada). */
export const applyLike = <T extends Pick<Project, 'slug' | 'liked' | 'likes'>>(project: T, slug: string): T =>
  project.slug !== slug ? project : { ...project, liked: !project.liked, likes: Math.max(0, project.likes + (project.liked ? -1 : 1)) };

/**
 * Curtir/descurtir com atualização otimista: o coração muda na hora em todas as telas
 * (detalhe, listas e perfis) e volta ao estado anterior se a API falhar.
 */
export function useToggleLike() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (slug: string) => api.toggleLike(slug),
    // onMutate roda ANTES da resposta da API: muda a tela na hora
    onMutate: async (slug) => {
      // cancela buscas em andamento para não sobrescrever a mudança
      await client.cancelQueries({ queryKey: queryKeys.project(slug) });
      // tira uma "foto" dos dados atuais para poder desfazer se der erro
      const snapshot = client.getQueriesData<unknown>({
        predicate: (q) => ['project', 'projects', 'member'].includes(String(q.queryKey[0])),
      });
      // inverte a curtida no detalhe, nas listas e nos perfis
      client.setQueryData<Project>(queryKeys.project(slug), (p) => p && applyLike(p, slug));
      client.setQueriesData<Project[]>({ queryKey: queryKeys.projectsAll }, (list) => list?.map((p) => applyLike(p, slug)));
      client.setQueriesData<MemberDetail>({ queryKey: ['member'] }, (m) =>
        m ? { ...m, projects: m.projects.map((p) => applyLike(p, slug)) } : m,
      );
      return { snapshot };
    },
    // se a API falhar, volta tudo como estava usando a foto
    onError: (_err, _slug, context) => {
      context?.snapshot.forEach(([key, data]) => client.setQueryData(key, data));
    },
    onSuccess: (project, slug) => {
      // Valor oficial do servidor (contagem real, caso outra pessoa tenha curtido ao mesmo tempo).
      client.setQueryData<Project>(queryKeys.project(slug), (p) => (p ? { ...p, likes: project.likes, liked: project.liked } : project));
    },
    // no final (com erro ou não) busca as listas de novo para ficar tudo certo
    onSettled: () => {
      client.invalidateQueries({ queryKey: queryKeys.projectsAll });
      client.invalidateQueries({ queryKey: ['member'] });
    },
  });
}
