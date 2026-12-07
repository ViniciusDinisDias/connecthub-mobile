// Esquema relacional (idempotente: roda a cada start). Equivale a uma migration inicial — pronto para virar Flyway/Liquibase.
// As colunas novas usam ADD COLUMN IF NOT EXISTS, então bancos já em produção são atualizados sem perder dados.
// anotação: "idempotente" = pode rodar 1 ou 100 vezes que o resultado é o mesmo (por causa do IF NOT EXISTS).
// anotação: as linhas que começam com "--" lá dentro são comentários de SQL (o JS não vê, quem lê é o Postgres).
export const SCHEMA = `
-- anotação: tabela de alunos. UNIQUE no slug e no e-mail = o banco não deixa repetir.
-- text[] = coluna do tipo lista de textos (recurso do Postgres), usada nas habilidades.
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  course text NOT NULL,
  year text NOT NULL,
  bio text NOT NULL DEFAULT '',
  skills text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
-- anotação: colunas que entraram depois (v1.1). assim quem já tinha o banco criado ganha elas sem apagar nada.
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar text NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS instagram text NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS linkedin text NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN IF NOT EXISTS contact_email text NOT NULL DEFAULT '';

-- anotação: tabela de projetos. hue = cor da capa (0 a 359). featured = aparece nos destaques.
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  summary text NOT NULL,
  description text NOT NULL DEFAULT '',
  course text NOT NULL,
  year text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  link text NOT NULL DEFAULT '',
  featured boolean NOT NULL DEFAULT false,
  hue integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE projects ADD COLUMN IF NOT EXISTS image text NOT NULL DEFAULT '';

-- anotação: tabela de ligação N:N (um projeto tem vários autores e um aluno tem vários projetos).
-- ON DELETE CASCADE = apagou o projeto (ou o aluno), apaga essas linhas junto automaticamente.
-- a chave primária é o PAR (projeto, aluno), então o mesmo aluno não entra 2x no mesmo projeto.
CREATE TABLE IF NOT EXISTS project_authors (
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  PRIMARY KEY (project_id, user_id)
);
-- anotação: curtidas, também N:N. a chave (projeto, aluno) garante 1 curtida por pessoa.
CREATE TABLE IF NOT EXISTS project_likes (
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, user_id)
);
-- anotação: as fotos ficam no próprio banco (bytea = bytes). owner_id = quem enviou.
CREATE TABLE IF NOT EXISTS images (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mime text NOT NULL,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- anotação: índices = tipo o índice de um livro, deixam as buscas por essas colunas bem mais rápidas.
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_authors_user ON project_authors (user_id);
CREATE INDEX IF NOT EXISTS idx_project_likes_user ON project_likes (user_id);
CREATE INDEX IF NOT EXISTS idx_images_owner ON images (owner_id);
`;
