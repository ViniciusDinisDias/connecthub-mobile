// função que transforma os filtros em "?chave=valor"
import { toQueryString } from '@/lib/list';
// request é a função genérica que faz as chamadas HTTP
import { request } from './http';
// importo só os tipos, para o TypeScript saber o formato dos dados
import type {
  LoginInput,
  Member,
  MemberDetail,
  MemberFilters,
  Meta,
  ProfileInput,
  Project,
  ProjectFilters,
  ProjectInput,
  RegistrationInput,
  Self,
  Session,
  UploadedImage,
} from './types';

// apelido curto para codificar textos na URL (ex: espaço vira %20)
const enc = encodeURIComponent;

/**
 * Cliente da API ConnectHub: um método por endpoint do contrato OpenAPI.
 * Nenhuma tela chama `fetch` diretamente; elas usam os hooks de `src/hooks`, que usam isto.
 */
export const api = {
  // rotas gerais: ver se a API está no ar e buscar listas (cursos, anos, tags)
  health: () => request<{ status: string }>('GET', '/health'),
  meta: () => request<Meta>('GET', '/meta'),

  // rotas de autenticação: cadastro, login e dados do usuário logado
  register: (body: RegistrationInput) => request<Session>('POST', '/auth/register', body),
  login: (body: LoginInput) => request<Session>('POST', '/auth/login', body),
  me: () => request<Self>('GET', '/auth/me'),

  // rotas de projetos: listar, ver um, criar, editar, apagar e curtir
  projects: (filters: ProjectFilters = {}) => request<Project[]>('GET', `/projects${toQueryString({ ...filters })}`),
  project: (slug: string) => request<Project>('GET', `/projects/${enc(slug)}`),
  createProject: (body: ProjectInput) => request<Project>('POST', '/projects', body),
  updateProject: (slug: string, body: ProjectInput) => request<Project>('PUT', `/projects/${enc(slug)}`, body),
  deleteProject: (slug: string) => request<null>('DELETE', `/projects/${enc(slug)}`),
  toggleLike: (slug: string) => request<Project>('POST', `/projects/${enc(slug)}/like`),

  // rotas de membros e do perfil
  members: (filters: MemberFilters = {}) => request<Member[]>('GET', `/members${toQueryString({ ...filters })}`),
  member: (slug: string) => request<MemberDetail>('GET', `/members/${enc(slug)}`),
  updateProfile: (body: ProfileInput) => request<Self>('PUT', '/profile', body),

  // envia uma imagem em base64 e recebe o endereço dela
  uploadImage: (dataUrl: string) => request<UploadedImage>('POST', '/images', { data: dataUrl }),
};
