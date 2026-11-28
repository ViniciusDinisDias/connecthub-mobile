/** Transforma "Design, React , ,Redação" em ["Design", "React", "Redação"] (mesma regra do servidor: únicos, até 30 caracteres). */
export function splitList(value: string, max = 10): string[] {
  // separa pela vírgula, tira espaços e remove itens vazios ou grandes demais
  const items = value
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s.length <= 30);
  // Set remove repetidos e o slice limita a quantidade
  return [...new Set(items)].slice(0, max);
}

/** Monta a query string ignorando filtros vazios: { q: 'app', course: '' } → "?q=app". */
export function toQueryString(filters: Record<string, string | undefined>): string {
  // fica só com os filtros que têm valor
  const entries = Object.entries(filters).filter((entry): entry is [string, string] => !!entry[1]);
  if (!entries.length) return '';
  // junta tudo em "chave=valor&chave=valor", codificando os textos
  return `?${entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')}`;
}
