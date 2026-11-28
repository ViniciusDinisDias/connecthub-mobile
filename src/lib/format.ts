/**
 * Funções puras de apresentação, portadas de `src/js/lib/html.js` do site.
 * Mesmas regras = mesmas cores e iniciais para cada pessoa/projeto no site e no app.
 */

// formatador de data em português, criado uma vez só e reaproveitado
const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });

/** "12 de mar. de 2026". */
export const fmtDate = (iso: string): string => {
  const date = new Date(iso);
  // se a data for inválida devolve vazio para não mostrar "Invalid Date"
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date);
};

/** Até duas iniciais em maiúsculas: "Lucas Andrade Silva" → "LA". */
export const initials = (name: string): string =>
  // separo o nome pelos espaços, tiro vazios, pego 2 partes e a primeira letra de cada
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

/** Mantém todas as cores geradas na faixa azul (220°) → roxo (280°) → vermelho (350°). */
export const brandHue = (n: number): number => 220 + (Math.abs(n) % 130);

/** Matiz estável derivado de um texto (o nome da pessoa). */
export const hueOf = (text: string): number =>
  // soma o código de cada letra para gerar sempre o mesmo número para o mesmo nome
  brandHue([...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7));

// monta a string de cor no formato hsl(matiz, saturação%, luz%)
export const hsl = (h: number, s: number, l: number): string => `hsl(${h}, ${s}%, ${l}%)`;

/** Par de cores do gradiente de capa de um projeto sem foto (igual ao `cover()` do site). */
export const coverGradient = (projectHue: number): [string, string] => {
  const hue = brandHue(projectHue);
  // duas cores: uma mais escura e outra 40° adiante e mais clara
  return [hsl(hue, 72, 38), hsl((hue + 40) % 360, 78, 52)];
};

/** "1 projeto" / "3 projetos". */
export const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;
