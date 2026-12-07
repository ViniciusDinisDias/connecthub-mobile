// anotação: coisas que usuários e projetos usam em comum (listas fixas e funções de ajuda).

// anotação: os cursos e anos válidos da ETEC. a validação só aceita valores destas listas.
export const COURSES = ['Desenvolvimento de Sistemas', 'Marketing', 'Eventos', 'Nutrição', 'Gastronomia'];
export const YEARS = ['1º ano', '2º ano', '3º ano'];

// anotação: transforma qualquer coisa em texto e tira os espaços das pontas.
// "?? ''" -> se vier null/undefined, usa texto vazio (assim não aparece "undefined" escrito).
export const clean = (v) => String(v ?? '').trim();

// anotação: slug = versão do texto que dá pra usar na URL.
// ex.: "Sabores do Brasil!" -> "sabores-do-brasil"
// passo a passo:
//  1. normalize('NFD') separa a letra do acento (é -> e + ´)
//  2. o replace com \u0300-\u036f apaga os acentos soltos
//  3. tudo minúsculo
//  4. o que não for letra/número vira "-"
//  5. tira "-" do começo e do fim
export function slugify(text) {
  return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// anotação: se o slug já existe, vai tentando "nome-2", "nome-3"... até achar um livre.
// "exists" é uma função que a gente passa, que responde se o slug já está em uso.
export function uniqueSlug(base, exists) {
  const root = slugify(base) || 'item';
  let slug = root, n = 2;
  while (exists(slug)) slug = `${root}-${n++}`;
  return slug;
}

// anotação: transforma "React, Node, React" ou ["React", "Node"] numa lista limpa.
// - aceita tanto array quanto texto separado por vírgula
// - new Set tira os repetidos
// - filter tira os vazios e os maiores que 30 letras
// - slice(0, max) limita a quantidade (padrão 10)
export function splitList(value, max = 10) {
  const items = Array.isArray(value) ? value : String(value ?? '').split(',');
  return [...new Set(items.map((s) => String(s).trim()).filter((s) => s && s.length <= 30))].slice(0, max);
}

// anotação: regex que confere se o texto é "/api/images/" + um UUID.
// UUID = id aleatório no formato 8-4-4-4-12 caracteres hexadecimais. o "i" no final ignora maiúscula/minúscula.
export const IMAGE_REF = /^\/api\/images\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
/** Extrai o id de uma referência de imagem ("/api/images/<uuid>"); null se inválida. */
// anotação: ?.[1] -> pega o grupo 1 do regex (o uuid) só se deu match. o "?." evita erro quando é null.
export const imageIdOf = (ref) => IMAGE_REF.exec(String(ref ?? ''))?.[1].toLowerCase() ?? null;

/** Versão assíncrona de uniqueSlug: consulta o banco só pelos candidatos, sem carregar todos os registros. */
// anotação: igual ao uniqueSlug, mas com "await" porque perguntar pro banco demora (é uma Promise).
export async function uniqueSlugAsync(base, exists) {
  const root = slugify(base) || 'item';
  let slug = root, n = 2;
  while (await exists(slug)) slug = `${root}-${n++}`;
  return slug;
}
