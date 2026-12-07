// anotação: camada "application" = os CASOS DE USO (o que o sistema faz: cadastrar, entrar, ver meus dados).
// ela usa as regras do domain e conversa com o banco pelos repositórios, mas não sabe nada de HTTP.
import { ConflictError, UnauthorizedError } from '../domain/errors.js';
import { buildUser, parseRegistration, toSelf } from '../domain/user.js';
import { uniqueSlugAsync } from '../domain/shared.js';

// anotação: "users", "hasher" e "tokens" vêm de fora (injeção de dependência, ver main.js)
export function createAuthUseCases({ users, hasher, tokens }) {
  // anotação: depois de cadastrar ou entrar, o app recebe { token, user }. o token vai em todo pedido depois.
  const session = (user) => ({ token: tokens.sign(user.id), user: toSelf(user) });
  return {
    // anotação: CADASTRO
    async register(input) {
      // 1. valida os campos (lança 400 se tiver erro)
      const data = parseRegistration(input);
      // 2. não deixa repetir e-mail (409)
      if (await users.findByEmail(data.email)) throw new ConflictError('Este e-mail já está cadastrado.');
      // 3. cria o slug do perfil a partir do nome (ex.: "lucas-almeida")
      const slug = await uniqueSlugAsync(data.name, (s) => users.slugExists(s));
      // 4. monta o usuário guardando o HASH da senha, nunca a senha
      const user = buildUser({ input: data, passwordHash: hasher.hash(data.password), slug });
      await users.add(user);
      // 5. já devolve logado, pra pessoa não ter que fazer login logo depois de cadastrar
      return session(user);
    },
    // anotação: LOGIN. "= {}" evita erro se vier sem corpo.
    async login({ email, password } = {}) {
      const user = await users.findByEmail(String(email ?? '').trim().toLowerCase());
      // anotação: a mensagem é a mesma pra "e-mail não existe" e "senha errada".
      // assim quem está tentando invadir não descobre quais e-mails estão cadastrados.
      if (!user || !hasher.verify(String(password ?? ''), user.passwordHash)) throw new UnauthorizedError('E-mail ou senha incorretos.');
      return session(user);
    },
    // anotação: GET /auth/me -> o app chama ao abrir pra conferir se o token salvo ainda vale
    async me(userId) {
      const user = await users.findById(userId);
      if (!user) throw new UnauthorizedError();
      return toSelf(user);
    },
  };
}
