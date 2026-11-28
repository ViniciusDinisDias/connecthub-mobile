// useQuery busca dados e guarda em cache; keepPreviousData mantém o resultado anterior
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { api } from '@/api/connecthub';
import type { MemberFilters, ProjectFilters } from '@/api/types';

/**
 * Chaves de cache centralizadas. Toda invalidação usa estas funções,
 * então não existe string de chave "solta" espalhada pelas telas.
 */
export const queryKeys = {
  meta: ['meta'] as const,
  projects: (filters: ProjectFilters = {}) => ['projects', normalize(filters)] as const,
  projectsAll: ['projects'] as const,
  project: (slug: string) => ['project', slug] as const,
  members: (filters: MemberFilters = {}) => ['members', normalize(filters)] as const,
  membersAll: ['members'] as const,
  member: (slug: string) => ['member', slug] as const,
};

/** Remove filtros vazios para que `{ q: '' }` e `{}` usem a mesma entrada de cache. */
function normalize<T extends object>(filters: T): Partial<T> {
  return Object.fromEntries(Object.entries(filters).filter(([, v]) => !!v)) as Partial<T>;
}

/** Cursos, anos, tags e habilidades existentes. Mudam pouco: 10 min de validade (igual ao site). */
export const useMeta = () => useQuery({ queryKey: queryKeys.meta, queryFn: api.meta, staleTime: 10 * 60_000 });

/** Lista de projetos. `placeholderData` mantém a lista anterior na tela enquanto um novo filtro carrega. */
export const useProjects = (filters: ProjectFilters = {}) =>
  useQuery({
    queryKey: queryKeys.projects(filters),
    queryFn: () => api.projects(normalize(filters)),
    placeholderData: keepPreviousData,
  });

export const useProject = (slug: string | undefined) =>
  // enabled: só busca quando tiver um slug
  useQuery({ queryKey: queryKeys.project(slug ?? ''), queryFn: () => api.project(slug!), enabled: !!slug });

// lista de membros, igual à de projetos
export const useMembers = (filters: MemberFilters = {}) =>
  useQuery({
    queryKey: queryKeys.members(filters),
    queryFn: () => api.members(normalize(filters)),
    placeholderData: keepPreviousData,
  });

// detalhe de um membro pelo slug
export const useMember = (slug: string | undefined) =>
  useQuery({ queryKey: queryKeys.member(slug ?? ''), queryFn: () => api.member(slug!), enabled: !!slug });
