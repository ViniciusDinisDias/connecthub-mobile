/**
 * Aceita só caminhos internos para o "voltar depois do login" (?next=).
 * Bloqueia URLs externas e "//host", que poderiam levar o usuário para fora do app. Mesmo critério do site.
 */
export const safeNext = (next: string | undefined | null): string | null =>
  // precisa começar com "/", não pode ser "//" e não pode ter "://"
  next && next.startsWith('/') && !next.startsWith('//') && !next.includes('://') ? next : null;
