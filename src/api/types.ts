/**
 * Tipos do contrato público da API (connecthub-backend/docs/openapi.yaml).
 * Se o back-end migrar para Java mantendo o contrato, este arquivo não muda.
 */

// listas usadas nos filtros e formulários
export interface Meta {
  courses: string[];
  years: string[];
  tags: string[];
  skills: string[];
}

/** Membro público (o e-mail de login nunca vem aqui). */
export interface Member {
  id: string;
  slug: string;
  name: string;
  course: string;
  year: string;
  bio: string;
  skills: string[];
  /** Referência "/api/images/<uuid>" ou vazio. */
  avatar: string;
  /** Só o usuário, sem "@". */
  instagram: string;
  /** Só o identificador de linkedin.com/in/<id>. */
  linkedin: string;
  /** Público e opcional. */
  contactEmail: string;
  createdAt: string;
  /** Presente apenas em GET /api/members. */
  projectCount?: number;
}

/** O próprio usuário logado (inclui o e-mail de login). */
export interface Self extends Member {
  email: string;
}

// o que a API devolve no login/cadastro: o token e o usuário
export interface Session {
  token: string;
  user: Self;
}

// formato de um projeto
export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  /** Omitida nas listas; presente só em GET /api/projects/:slug. */
  description?: string;
  course: string;
  year: string;
  tags: string[];
  link: string;
  image: string;
  featured: boolean;
  /** Matiz usado na capa quando não há foto. */
  hue: number;
  likes: number;
  liked: boolean;
  authors: Member[];
  createdAt: string;
}

// membro com a lista de projetos dele (tela de detalhe)
export interface MemberDetail extends Member {
  projects: Project[];
}

// a partir daqui são os dados que o app ENVIA nos formulários
export interface ProjectInput {
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  course: string;
  year: string;
  /** Separadas por vírgula (máx. 8). */
  tags: string;
  link: string;
  image: string;
}

export interface RegistrationInput {
  name: string;
  email: string;
  password: string;
  course: string;
  year: string;
  skills: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface ProfileInput {
  bio: string;
  avatar: string;
  instagram: string;
  linkedin: string;
  contactEmail: string;
  skills: string;
  course: string;
  year: string;
}

// filtros opcionais das listas (o "?" deixa o campo opcional)
export interface ProjectFilters {
  q?: string;
  course?: string;
  tag?: string;
  featured?: string;
}

export interface MemberFilters {
  q?: string;
  course?: string;
  skill?: string;
}

// resposta do envio de imagem
export interface UploadedImage {
  id: string;
  url: string;
}

/** Corpo de erro padrão: { error, details: { campo: mensagem } }. */
export interface ApiErrorBody {
  error?: string;
  details?: Record<string, string>;
}
