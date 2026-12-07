// anotação: versão com banco de verdade (PostgreSQL). mesmas funções da versão em memória.
// usa a biblioteca "pg" (a única dependência do projeto!).
import pg from 'pg';
import { ConflictError } from '../../../domain/errors.js';
import { SCHEMA } from './schema.js';

// anotação: lista de colunas do usuário, reaproveitada em vários SELECT.
// no banco os nomes são snake_case (password_hash) e no JS são camelCase (passwordHash).
// o "AS" renomeia na hora de buscar. id::text converte o uuid em texto.
const USER = `id::text AS id, slug, name, email, password_hash AS "passwordHash", course, year, bio, skills,
  avatar, instagram, linkedin, contact_email AS "contactEmail", created_at AS "createdAt"`;
// anotação: SELECT base dos projetos. autores e curtidas ficam em OUTRAS tabelas (relação N pra N),
// então usa subconsultas com array_agg pra juntar tudo numa lista: authorIds = ['id1', 'id2'].
// COALESCE(..., '{}') = se não tiver nenhum, devolve lista vazia em vez de null.
const PROJECT = `SELECT p.id::text AS id, p.slug, p.title, p.subtitle, p.summary, p.description, p.course, p.year, p.tags, p.link, p.image,
  p.featured, p.hue, p.created_at AS "createdAt",
  COALESCE((SELECT array_agg(a.user_id::text ORDER BY a.position) FROM project_authors a WHERE a.project_id = p.id), '{}'::text[]) AS "authorIds",
  COALESCE((SELECT array_agg(l.user_id::text) FROM project_likes l WHERE l.project_id = p.id), '{}'::text[]) AS likes
  FROM projects p`;
// anotação: o pg devolve a data como objeto Date; aqui converte pra texto ISO, igual à versão em memória
const iso = (row) => row && { ...row, createdAt: new Date(row.createdAt).toISOString() };

export function createPostgresPersistence(connectionString) {
  // anotação: Pool = "piscina" de conexões. em vez de abrir uma conexão por pedido (lento),
  // mantém até 5 abertas e vai reaproveitando. 30_000 = 30 mil ms (o _ é só pra facilitar a leitura).
  const pool = new pg.Pool({ connectionString, max: 5, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 15_000 });
  pool.on('error', (e) => console.error('[pg] erro em conexão ociosa:', e.message));
  // anotação: atalhos: q = roda a query; one = devolve só a 1ª linha; many = devolve todas as linhas.
  // IMPORTANTE: os valores vão separados em "params" ($1, $2...), nunca colados no texto do SQL.
  // isso evita SQL Injection (alguém digitar um comando SQL no campo e ele ser executado).
  const q = (text, params) => pool.query(text, params);
  const one = async (text, params) => iso((await q(text, params)).rows[0]);
  const many = async (text, params) => (await q(text, params)).rows.map(iso);

  // anotação: repositório de USUÁRIOS (tabela users)
  const users = {
    all: () => many(`SELECT ${USER} FROM users`),
    count: async () => (await q('SELECT count(*)::int AS n FROM users')).rows[0].n,
    findById: (id) => one(`SELECT ${USER} FROM users WHERE id = $1::uuid`, [id]),
    // anotação: ANY($1) = "id está dentro desta lista". se a lista está vazia nem vai no banco.
    findByIds: async (ids) => (ids.length ? many(`SELECT ${USER} FROM users WHERE id = ANY($1::uuid[])`, [ids]) : []),
    findByEmail: (email) => one(`SELECT ${USER} FROM users WHERE email = $1`, [email]),
    findBySlug: (slug) => one(`SELECT ${USER} FROM users WHERE slug = $1`, [slug]),
    slugExists: async (slug) => (await q('SELECT 1 FROM users WHERE slug = $1', [slug])).rowCount > 0,
    async add(u) {
      try {
        await q(`INSERT INTO users (id, slug, name, email, password_hash, course, year, bio, skills, avatar, instagram, linkedin, contact_email, created_at)
                 VALUES ($1::uuid,$2,$3,$4,$5,$6,$7,$8,$9::text[],$10,$11,$12,$13,$14)`,
          [u.id, u.slug, u.name, u.email, u.passwordHash, u.course, u.year, u.bio, u.skills,
           u.avatar ?? '', u.instagram ?? '', u.linkedin ?? '', u.contactEmail ?? '', u.createdAt]);
      } catch (e) { if (e.code === '23505') throw new ConflictError('Este e-mail já está cadastrado.'); throw e; }
      // anotação: 23505 = código de erro do Postgres pra "valor repetido numa coluna UNIQUE"
    },
    // anotação: só atualiza os campos do perfil (nome, e-mail e senha não mudam por aqui)
    update: (u) => q(`UPDATE users SET bio=$2, skills=$3::text[], course=$4, year=$5, avatar=$6, instagram=$7, linkedin=$8, contact_email=$9
                      WHERE id=$1::uuid`, [u.id, u.bio, u.skills, u.course, u.year, u.avatar ?? '', u.instagram ?? '', u.linkedin ?? '', u.contactEmail ?? '']),
    // anotação: unnest "abre" o array de habilidades em várias linhas; DISTINCT tira os repetidos
    allSkills: async () => (await q('SELECT DISTINCT unnest(skills) AS s FROM users')).rows.map((r) => r.s),
  };

  // anotação: repositório de PROJETOS (tabelas projects, project_authors e project_likes)
  const projects = {
    all: () => many(`${PROJECT} ORDER BY p.created_at DESC`),
    count: async () => (await q('SELECT count(*)::int AS n FROM projects')).rows[0].n,
    findBySlug: (slug) => one(`${PROJECT} WHERE p.slug = $1`, [slug]),
    slugExists: async (slug) => (await q('SELECT 1 FROM projects WHERE slug = $1', [slug])).rowCount > 0,
    findByAuthor: (userId) => many(`${PROJECT} WHERE EXISTS (SELECT 1 FROM project_authors a WHERE a.project_id = p.id AND a.user_id = $1::uuid) ORDER BY p.created_at DESC`, [userId]),
    // anotação: criar projeto usa TRANSAÇÃO (BEGIN ... COMMIT), porque grava em 2 tabelas.
    // ou salva tudo, ou nada: se der erro no meio, o ROLLBACK desfaz o que já tinha gravado.
    // precisa pegar um "client" só pra ele, porque a transação tem que rodar toda na mesma conexão.
    async add(p) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(`INSERT INTO projects (id, slug, title, subtitle, summary, description, course, year, tags, link, image, featured, hue, created_at)
          VALUES ($1::uuid,$2,$3,$4,$5,$6,$7,$8,$9::text[],$10,$11,$12,$13,$14)`,
          [p.id, p.slug, p.title, p.subtitle, p.summary, p.description, p.course, p.year, p.tags, p.link, p.image ?? '', p.featured, p.hue, p.createdAt]);
        // anotação: entries() dá [posição, valor]. a posição guarda a ordem dos autores.
        for (const [i, userId] of p.authorIds.entries())
          await client.query('INSERT INTO project_authors (project_id, user_id, position) VALUES ($1::uuid,$2::uuid,$3)', [p.id, userId, i]);
        await client.query('COMMIT');
      } catch (e) {
        await client.query('ROLLBACK');
        if (e.code === '23505') throw new ConflictError('Já existe um projeto com esse título. Tente outro.');
        throw e;
      } finally { client.release(); }
      // anotação: finally roda sempre (com erro ou sem). release devolve a conexão pro pool.
      // se esquecer isso, as 5 conexões acabam e o servidor trava.
    },
    update: (p) => q(`UPDATE projects SET title=$2, subtitle=$3, summary=$4, description=$5, course=$6, year=$7, tags=$8::text[], link=$9, image=$10
                      WHERE id=$1::uuid`, [p.id, p.title, p.subtitle, p.summary, p.description, p.course, p.year, p.tags, p.link, p.image ?? '']),
    // anotação: autores e curtidas somem junto por causa do ON DELETE CASCADE (ver schema.js)
    remove: (id) => q('DELETE FROM projects WHERE id = $1::uuid', [id]),
    // anotação: tenta apagar a curtida. se não apagou nada (rowCount 0), é porque não tinha -> então insere.
    async toggleLike(id, userId) {
      const del = await q('DELETE FROM project_likes WHERE project_id=$1::uuid AND user_id=$2::uuid', [id, userId]);
      if (!del.rowCount) await q('INSERT INTO project_likes (project_id, user_id) VALUES ($1::uuid,$2::uuid) ON CONFLICT DO NOTHING', [id, userId]);
    },
    // anotação: GROUP BY conta os projetos de cada aluno direto no banco.
    // Object.fromEntries transforma [[id, n], ...] em { id: n }
    async countsByAuthor() {
      const { rows } = await q('SELECT user_id::text AS id, count(*)::int AS n FROM project_authors GROUP BY user_id');
      return Object.fromEntries(rows.map((r) => [r.id, r.n]));
    },
    allTags: async () => (await q('SELECT DISTINCT unnest(tags) AS t FROM projects')).rows.map((r) => r.t),
  };

  // Imagens (já reduzidas pelo navegador, até 450 KB) ficam no banco; o conteúdo é imutável e servido com cache longo.
  // anotação: a coluna "data" é bytea (bytes). o pg converte o Buffer do Node automaticamente.
  const images = {
    add: (img) => q('INSERT INTO images (id, owner_id, mime, data, created_at) VALUES ($1::uuid,$2::uuid,$3,$4,$5)', [img.id, img.ownerId, img.mime, img.data, img.createdAt]),
    find: async (id) => (await q('SELECT id::text AS id, mime, data FROM images WHERE id = $1::uuid', [id])).rows[0],
    meta: async (id) => (await q('SELECT id::text AS id, owner_id::text AS "ownerId" FROM images WHERE id = $1::uuid', [id])).rows[0],
    remove: (id) => q('DELETE FROM images WHERE id = $1::uuid', [id]),
  };

  return {
    users, projects, images,
    // anotação: init cria as tabelas (se ainda não existem) ao ligar o servidor
    init: () => q(SCHEMA),
    // anotação: TRUNCATE esvazia as tabelas (só usado nos testes)
    reset: () => q('TRUNCATE images, project_likes, project_authors, projects, users'),
    // anotação: ping = consulta bobinha só pra ver se o banco responde (usada no /api/health)
    ping: () => q('SELECT 1'),
    close: () => pool.end(),
  };
}
