// anotação: como a SENHA é guardada. regra de ouro: nunca salvar a senha "pura" no banco.
// usa o scrypt (já vem no Node, não precisa instalar bcrypt). ele é lento de propósito,
// pra ficar caro alguém tentar adivinhar milhões de senhas se o banco vazar.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const passwordHasher = {
  // anotação: gera um "salt" (16 bytes aleatórios) diferente pra cada usuário.
  // assim duas pessoas com a mesma senha ficam com hashes diferentes no banco.
  // o que fica salvo é "salt:hash".
  hash(password) {
    const salt = randomBytes(16).toString('hex');
    return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
  },
  // anotação: pra conferir, separa o salt, faz o hash da senha digitada com o MESMO salt e compara.
  verify(password, stored) {
    const [salt, hash] = String(stored).split(':');
    if (!salt || !hash) return false;
    const expected = Buffer.from(hash, 'hex');
    const actual = scryptSync(password, salt, 64);
    // anotação: timingSafeEqual compara sempre no mesmo tempo, não para no primeiro byte diferente.
    // com o "===" normal daria pra descobrir coisas medindo o tempo de resposta (ataque de tempo).
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  },
};
