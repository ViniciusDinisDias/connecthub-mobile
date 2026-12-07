# ConnectHub Mobile

App iOS/Android do **ConnectHub** (ETEC Camargo Aranha): projetos e talentos dos alunos no celular.
Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router · TanStack Query.
Consome a mesma API do site, que fica na pasta [backend/](backend/) (contrato em `backend/docs/openapi.yaml`).

- **Passo a passo para rodar do zero (ex.: na escola):** [docs/COMO-RODAR.md](docs/COMO-RODAR.md)
- **Como o projeto funciona (para entender e apresentar):** [docs/COMO-FUNCIONA.md](docs/COMO-FUNCIONA.md)
- Documentação técnica completa: [docs/DOCUMENTACAO.md](docs/DOCUMENTACAO.md)

## Rodar

```bash
# 1) API (em outro terminal)
cd backend && npm install
SEED_DEMO=true npm run dev            # http://localhost:3000 · login demo: lucas@exemplo.com / connecthub123

# 2) App
npm install
npm start                             # leia o QR code com o Expo Go (SDK 58)
```

Sem `.env`, em desenvolvimento o app procura a API no IP da máquina que roda o `expo start`, porta 3000.
Emulador Android: `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000`. API publicada: a URL dela. Veja `.env.example`.

## Scripts

| Comando | |
|---|---|
| `npm start` · `npm run android` · `npm run ios` | desenvolvimento |
| `npm run typecheck` · `npm run lint` | qualidade |
| `npm test` | 33 testes (lógica, cliente HTTP, componentes) |
| `CONNECTHUB_API_URL=http://localhost:3010 npm run test:contract` | 11 testes contra uma API real de teste |

## Estrutura

```
src/app/          rotas (abas: Início, Projetos, Publicar, Comunidade, Perfil + telas de pilha)
src/components/   ui/ (design system) · project/ · member/ · forms/ · brand/
src/hooks/        consultas, mutações, formulário, upload de foto
src/api/          cliente HTTP tipado (1 função por endpoint)
src/providers/    tema, sessão (SecureStore), cache, avisos
src/theme/        tokens de cor, espaço e tipografia (espelham o CSS do site)
src/lib/          funções puras testadas
```

## Build

`eas.json` tem os perfis `development`, `preview` (APK para testar) e `production`.
Troque `https://SUA-API.onrender.com` pela URL real da API e rode `npx eas-cli@latest build --profile preview --platform android`.

📘 **Documentação técnica completa:** [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md) — arquitetura, navegação,
dados, sessão, componentização, design system, testes, segurança, build e decisões técnicas.
