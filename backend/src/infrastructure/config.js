// anotação: configurações do servidor, lidas das VARIÁVEIS DE AMBIENTE (process.env).
// em casa não precisa configurar nada (tem valor padrão pra tudo). no Render a gente configura no painel.
import { randomBytes } from 'node:crypto';

// anotação: NODE_ENV=production quando está publicado na internet
const isProd = process.env.NODE_ENV === 'production';
// anotação: avisos no terminal se esquecer de configurar algo importante em produção
if (isProd && !process.env.AUTH_SECRET) console.warn('[aviso] AUTH_SECRET não definido: usando segredo temporário (sessões expiram a cada reinício).');
if (isProd && !process.env.DATABASE_URL) console.warn('[aviso] DATABASE_URL não definido: usando memória (dados serão perdidos ao reiniciar).');

export const config = {
  isProd,
  // anotação: porta do servidor. o Render define a PORT sozinho; em casa fica 3000.
  port: Number(process.env.PORT) || 3000,
  // anotação: segredo usado pra assinar os tokens de login. em produção, se não tiver, gera um aleatório
  // (mas aí todo mundo é deslogado quando o servidor reinicia). em dev usa um fixo pra facilitar.
  secret: process.env.AUTH_SECRET || (isProd ? randomBytes(32).toString('hex') : 'dev-secret-change-me'),
  // anotação: endereço do PostgreSQL. vazio = usa a memória.
  databaseUrl: process.env.DATABASE_URL || '',
  // anotação: CORS -> quais sites podem chamar a API. "*" = todos. pode passar vários separados por vírgula.
  // o replace tira a barra do final ("https://site.com/" -> "https://site.com") pra comparação dar certo.
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '*').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean),
  // anotação: criar dados de exemplo? por padrão SIM em dev e NÃO em produção.
  seedDemo: (process.env.SEED_DEMO ?? (isProd ? 'false' : 'true')) === 'true',
};
