// anotação: TOKEN de login, parecido com um JWT, mas feito na mão (sem biblioteca).
// formato: "<dados em base64>.<assinatura>"
// os dados são { sub: idDoUsuario, exp: quandoVence }. a assinatura prova que fomos NÓS que criamos o token.
import { createHmac, timingSafeEqual } from 'node:crypto';

// anotação: base64url = base64 que pode ir em URL/header sem problema (troca + e / por - e _)
const b64 = (s) => Buffer.from(s).toString('base64url');

// anotação: ttlSeconds = tempo de vida do token. 60 * 60 * 24 * 7 = 7 dias em segundos.
export function createTokenService(secret, ttlSeconds = 60 * 60 * 24 * 7) {
  // anotação: HMAC-SHA256 = assinatura usando o segredo do servidor.
  // sem saber o segredo, ninguém consegue gerar uma assinatura válida.
  const mac = (payload) => createHmac('sha256', secret).update(payload).digest('base64url');
  return {
    // anotação: cria o token. Date.now() é em milissegundos, por isso divide por 1000 (vira segundos).
    sign(userId) {
      const payload = b64(JSON.stringify({ sub: userId, exp: Math.floor(Date.now() / 1000) + ttlSeconds }));
      return `${payload}.${mac(payload)}`;
    },
    // anotação: confere o token e devolve o id do usuário, ou null se for inválido/vencido.
    verify(token) {
      const [payload, signature] = String(token ?? '').split('.');
      if (!payload || !signature) return null;
      // anotação: recalcula a assinatura e compara. se alguém mexeu no payload (ex.: trocou o id), não bate.
      const expected = Buffer.from(mac(payload)), given = Buffer.from(signature);
      if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
      // anotação: try/catch porque o JSON.parse pode quebrar se o texto estiver estragado
      try {
        const { sub, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
        // anotação: se ainda não venceu, devolve o id. senão null (app desloga).
        return exp > Date.now() / 1000 ? sub : null;
      } catch { return null; }
    },
  };
}
