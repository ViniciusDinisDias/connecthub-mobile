// Composition root: único lugar que conhece todas as camadas.
// anotação: "composition root" = é aqui que a gente MONTA o app, ligando as peças.
// as outras camadas não se conhecem direito, quem junta tudo é este arquivo.
// ordem das camadas (de dentro pra fora): domain -> application -> infrastructure/presentation.
import { pathToFileURL } from 'node:url';
import { config } from './infrastructure/config.js';
import { createPersistence } from './infrastructure/persistence/index.js';
import { seedDemo } from './infrastructure/seed.js';
import { passwordHasher } from './infrastructure/passwordHasher.js';
import { createTokenService } from './infrastructure/tokenService.js';
import { createAuthUseCases } from './application/authUseCases.js';
import { createProjectUseCases } from './application/projectUseCases.js';
import { createCommunityUseCases } from './application/communityUseCases.js';
import { createImageGuard, createImageUseCases } from './application/imageUseCases.js';
import { buildRoutes } from './presentation/http/routes.js';
import { createServer } from './presentation/http/server.js';

// anotação: createApp recebe a persistência "de fora" (injeção de dependência).
// por isso os testes conseguem passar um banco em memória e o servidor real passa o Postgres.
// secret e allowedOrigins têm valor padrão vindo do config, mas dá pra trocar nos testes.
export function createApp({ persistence, secret = config.secret, allowedOrigins = config.allowedOrigins }) {
  // anotação: desestruturação -> pega os 3 "repositórios" de dentro do objeto persistence
  const { users, projects, images } = persistence;
  // anotação: o imageGuard confere se a imagem é do próprio usuário (usado no perfil e nos projetos)
  const imageGuard = createImageGuard({ images });
  // anotação: serviço que cria e confere os tokens de login
  const tokens = createTokenService(secret);
  // anotação: aqui cada caso de uso recebe só o que precisa (users, projects, hasher...)
  const router = buildRoutes({
    auth: createAuthUseCases({ users, hasher: passwordHasher, tokens }),
    projects: createProjectUseCases({ projects, users, imageGuard }),
    community: createCommunityUseCases({ users, projects, imageGuard }),
    images: createImageUseCases({ images }),
    ping: persistence.ping,
  });
  // anotação: função que descobre QUEM está fazendo a requisição.
  // o app manda o header "Authorization: Bearer <token>".
  // slice(7) corta o texto "Bearer " (7 letras contando o espaço) e sobra só o token.
  // se o token for válido, busca o usuário no banco; senão devolve null (visitante).
  const authenticate = async (req) => {
    const header = req.headers.authorization ?? '';
    const id = header.startsWith('Bearer ') ? tokens.verify(header.slice(7)) : null;
    return id ? (await users.findById(id)) ?? null : null;
  };
  return createServer({ router, authenticate, allowedOrigins });
}

// só liga o servidor quando este arquivo é executado direto (node src/main.js), não quando é importado nos testes.
// pathToFileURL converte o caminho certinho no Windows (barras invertidas, acentos e espaços).
// anotação: process.argv[1] = caminho do arquivo que o node executou.
// import.meta.url = endereço DESTE arquivo. se forem iguais, quer dizer que rodaram ele direto.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // anotação: se tiver DATABASE_URL usa Postgres, senão usa memória (ver persistence/index.js)
  const persistence = createPersistence(config.databaseUrl);
  // anotação: init cria as tabelas (no Postgres). top-level await funciona porque o projeto é "type": "module"
  await persistence.init();
  // anotação: coloca os alunos e projetos de exemplo, só se o banco estiver vazio
  if (config.seedDemo && (await seedDemo(persistence))) console.log('Dados de demonstração criados.');
  // anotação: '0.0.0.0' = aceita conexão de qualquer IP da rede (o celular precisa disso pra achar o PC)
  const server = createApp({ persistence }).listen(config.port, '0.0.0.0', () =>
    console.log(`ConnectHub API em http://localhost:${config.port} (${config.databaseUrl ? 'PostgreSQL' : 'memória'})`));
  // anotação: desligamento "educado" (graceful shutdown): para de aceitar pedidos, fecha o banco e sai.
  // SIGINT = Ctrl+C no terminal. SIGTERM = quando o Render/Docker manda o processo parar.
  const stop = () => server.close(async () => { await persistence.close(); process.exit(0); });
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
}
