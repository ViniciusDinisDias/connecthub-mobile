# ConnectHub Mobile — Documentação técnica

Aplicativo iOS/Android do **ConnectHub** (ETEC Camargo Aranha), construído com **Expo SDK 58**.
Consome a mesma API do site (`connecthub-backend`, contrato em `docs/openapi.yaml`) e reproduz todas as
funcionalidades do front-end web, com padrões de interface próprios de celular.

> Versão do documento: 1.0 · App 1.0.0 · Expo SDK 58 · React Native 0.88 · React 19.3

---

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Stack e versões](#2-stack-e-versões)
3. [Como rodar](#3-como-rodar)
4. [Arquitetura](#4-arquitetura)
5. [Estrutura de pastas](#5-estrutura-de-pastas)
6. [Navegação e rotas](#6-navegação-e-rotas)
7. [Camada de dados](#7-camada-de-dados)
8. [Sessão e autenticação](#8-sessão-e-autenticação)
9. [Componentização](#9-componentização)
10. [Design system e tema](#10-design-system-e-tema)
11. [Formulários e validação](#11-formulários-e-validação)
12. [Fotos (perfil e capa)](#12-fotos-perfil-e-capa)
13. [Acessibilidade](#13-acessibilidade)
14. [Desempenho](#14-desempenho)
15. [Segurança e privacidade](#15-segurança-e-privacidade)
16. [Testes](#16-testes)
17. [Qualidade de código](#17-qualidade-de-código)
18. [Build e publicação](#18-build-e-publicação)
19. [Decisões técnicas](#19-decisões-técnicas)
20. [Diferenças em relação ao site](#20-diferenças-em-relação-ao-site)
21. [Limitações conhecidas e próximos passos](#21-limitações-conhecidas-e-próximos-passos)
22. [Guia rápido para contribuir](#22-guia-rápido-para-contribuir)

---

## 1. Visão geral

### Objetivo
Levar o ConnectHub para o celular: descobrir projetos dos alunos, conhecer pessoas de outros cursos,
publicar e editar projetos, curtir, e manter o perfil com foto e contatos.

### Escopo (paridade com o site)

| Site (rota web) | App (tela) | Arquivo |
|---|---|---|
| `/` início | Aba **Início** | `src/app/(tabs)/index.tsx` |
| `/projetos?q=&course=&tag=` | Aba **Projetos** (mesmos filtros na URL) | `src/app/(tabs)/projetos.tsx` |
| `/projetos/:slug` | Detalhe do projeto | `src/app/projetos/[slug]/index.tsx` |
| `/projetos/publicar` | Aba **Publicar** | `src/app/(tabs)/publicar.tsx` |
| `/projetos/:slug/editar` | Editar projeto (protegida) | `src/app/projetos/[slug]/editar.tsx` |
| `/comunidade?q=&course=` | Aba **Comunidade** | `src/app/(tabs)/comunidade.tsx` |
| `/comunidade/:slug` | Perfil público | `src/app/comunidade/[slug].tsx` |
| `/comunidade/:slug?editar=1` (painel inline) | Editar perfil (tela própria, protegida) | `src/app/perfil/editar.tsx` |
| `/talentos?skill=` | Talentos | `src/app/talentos.tsx` |
| `/entrar?next=` · `/cadastro` | Entrar · Criar conta | `src/app/entrar.tsx` · `src/app/cadastro.tsx` |
| `/sobre` · `/privacidade` · `/termos` | Páginas institucionais | `src/app/sobre.tsx` etc. |
| Menu do cabeçalho / tema / sair | Aba **Perfil** (conta, aparência, links, sair) | `src/app/(tabs)/perfil.tsx` |
| 404 | Não encontrado | `src/app/+not-found.tsx` |

Nenhuma mudança no back-end foi necessária. O app não envia cabeçalho `Origin`, então o CORS da API
(`ALLOWED_ORIGINS`) não se aplica a ele.

---

## 2. Stack e versões

| Camada | Tecnologia | Por quê |
|---|---|---|
| Plataforma | **Expo SDK 58** (React Native 0.88, React 19.3, nova arquitetura) | Build/assinatura na nuvem (EAS), atualizações OTA, módulos nativos prontos |
| Linguagem | **TypeScript 6** em modo `strict` + `noUncheckedIndexedAccess` | Contrato da API tipado de ponta a ponta |
| Navegação | **Expo Router 58** (rotas por arquivo, `Stack` + abas JS, rotas tipadas) | Mesma lógica de URL do site; deep links de graça |
| Dados remotos | **TanStack Query 5** | Cache, deduplicação, retry, atualização otimista |
| Armazenamento seguro | **expo-secure-store** (Keychain/Keystore) | Token de login fora de texto puro |
| Preferências | **AsyncStorage** | Tema escolhido |
| Imagens | **expo-image** (cache em disco), **expo-image-picker**, **expo-image-manipulator** | Fotos rápidas e recorte/compressão no aparelho |
| Gráficos | **react-native-svg** (ícones), **expo-linear-gradient** | Mesmos ícones e gradientes do site |
| Interação | **expo-haptics**, **expo-web-browser**, **expo-linking** | Vibração leve, links externos, Instagram/LinkedIn/e-mail |
| Testes | **jest-expo**, **React Native Testing Library 14**, **undici** (contrato) | Unidade, componente e contrato com a API real |
| Lint | **ESLint 9** + `eslint-config-expo` (inclui regras do React Compiler) | Detecta padrões inseguros de hooks |

As versões nativas seguem a tabela oficial do SDK (`expo/bundledNativeModules.json`). Para atualizar:
`npx expo install --fix`.

---

## 3. Como rodar

### Pré-requisitos
- Node.js **22.13+** (exigido pela RNTL 14) e npm.
- Para testar no celular: app **Expo Go** (SDK 58) ou um *development build* (ver §18).
- Emulador Android (Android Studio) ou simulador iOS (Xcode, só no macOS) — opcional.

### 1) Suba a API
```bash
cd connecthub-backend
npm install
SEED_DEMO=true npm run dev          # http://localhost:3000 (dados em memória + usuários de demonstração)
```
Login de demonstração: `lucas@exemplo.com` / `connecthub123`.

### 2) Rode o app
```bash
cd connecthub-mobile
npm install
cp .env.example .env                # opcional (ver abaixo)
npm start                           # abre o Expo; leia o QR code com o Expo Go
```

### URL da API (`EXPO_PUBLIC_API_URL`)
Resolvida em `src/config/env.ts`, nesta ordem:
1. `EXPO_PUBLIC_API_URL` (arquivo `.env` ou variável do EAS) — **sempre vence**.
2. Em desenvolvimento, sem variável: o **IP da máquina que roda o `expo start`**, porta 3000.
   O celular já usa esse IP para baixar o código, então alcança a API local sem configuração.

| Cenário | Valor |
|---|---|
| Celular físico, API local | vazio (automático) ou `http://<IP-da-máquina>:3000` |
| Emulador Android, API local | `http://10.0.2.2:3000` |
| Simulador iOS, API local | `http://localhost:3000` |
| API publicada | `https://sua-api.onrender.com` |

> Variáveis `EXPO_PUBLIC_*` entram no bundle em tempo de build. Não coloque segredos nelas.

### Scripts

| Comando | O que faz |
|---|---|
| `npm start` | Servidor de desenvolvimento (Metro) |
| `npm run android` / `npm run ios` | Abre direto no emulador/simulador |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Testes de unidade e componentes |
| `npm run test:contract` | Teste de contrato contra uma API real (precisa de `CONNECTHUB_API_URL`) |
| `npm run doctor` | `expo-doctor` (diagnóstico de dependências) |

---

## 4. Arquitetura

### Camadas
```
┌──────────────────────────────────────────────────────────────┐
│  src/app/            TELAS (rotas)  — orquestram, sem estilo  │
│        │ usam                                                 │
│        ▼                                                      │
│  src/components/     COMPONENTES                              │
│     ├─ ui/           design system (não conhece a API)        │
│     └─ project/ member/ forms/ brand/   domínio               │
│        │ usam                                                 │
│        ▼                                                      │
│  src/hooks/          HOOKS — useProjects, useToggleLike,      │
│                      useForm, useImageUpload…                 │
│        │ chamam                                               │
│        ▼                                                      │
│  src/api/            CLIENTE HTTP tipado (1 função/endpoint)  │
│        │ fetch                                                │
│        ▼                                                      │
│  connecthub-backend  /api/*  (OpenAPI)                        │
└──────────────────────────────────────────────────────────────┘
  Transversal: src/providers (tema, sessão, cache, avisos) · src/theme (tokens)
               src/lib (funções puras) · src/content (textos) · src/config (ambiente)
```

### Regras de dependência
- **Telas** não chamam `fetch` nem `api.*` diretamente: usam hooks de `src/hooks`.
- **`components/ui`** não importa nada de `api`, `hooks` de dados ou `providers/SessionProvider`.
  Só tema e ícones. Isso permite reutilizar o design system em qualquer tela.
- **Componentes de domínio** (`project/`, `member/`) conhecem os tipos da API e podem usar hooks
  (ex.: `LikeButton` usa `useToggleLike`).
- **`lib/`** só tem funções puras (sem React), testadas isoladamente.
- **`api/`** não conhece React. A ponte com a sessão é feita por `setAuthToken` / `setUnauthorizedHandler`.

### Providers (ordem em `AppProviders.tsx`)
```
ThemeProvider → SafeAreaProvider → QueryClientProvider → SessionProvider → ToastProvider → telas
```
A ordem é intencional: a sessão usa o cache (para reiniciá-lo no login/logout) e os avisos usam o tema.

---

## 5. Estrutura de pastas

```
connecthub-mobile/
├─ app.json                 configuração Expo (nome, ícones, scheme, plugins nativos)
├─ eas.json                 perfis de build (development, preview/APK, production)
├─ .env.example             EXPO_PUBLIC_API_URL
├─ assets/                  ícones e splash gerados a partir do logo do site
├─ src/
│  ├─ app/                  ROTAS (cada arquivo é uma tela) — Expo Router
│  │  ├─ _layout.tsx        raiz: providers, splash, Stack, rotas protegidas
│  │  ├─ (tabs)/            abas: index, projetos, publicar, comunidade, perfil
│  │  ├─ projetos/[slug]/   index (detalhe) · editar
│  │  ├─ comunidade/[slug].tsx
│  │  ├─ perfil/editar.tsx
│  │  ├─ entrar · cadastro · talentos · sobre · privacidade · termos · +not-found
│  ├─ api/                  types.ts (contrato) · http.ts (fetch/erros) · connecthub.ts (endpoints)
│  ├─ components/
│  │  ├─ ui/                design system (Button, Card, Chip, TextField, Avatar, Icon…)
│  │  ├─ project/           ProjectCard, ProjectCover, ProjectForm, LikeButton, AuthorRow
│  │  ├─ member/            MemberCard, ContactLinks
│  │  ├─ forms/             ImageField
│  │  └─ brand/             Logo, AuthHeader, AuthPrompt, StaticDocScreen
│  ├─ hooks/                queries, mutations, useForm, useImageUpload, utilitários
│  ├─ providers/            Theme, Session, Toast, AppProviders (React Query)
│  ├─ theme/                tokens.ts (cores, espaço, tipografia) · useThemedStyles
│  ├─ lib/                  funções puras: format, image, contacts, list, navigation, storage, profile
│  ├─ content/              textos da home e páginas institucionais
│  └─ config/env.ts         URL da API e tempos
├─ __tests__/               unidade, componentes e integration/ (contrato)
├─ test-fixtures/           JPEG de teste e fetch real para o contrato
└─ docs/DOCUMENTACAO.md     este documento
```
Convenção do Expo: **só rotas ficam em `src/app/`**. Qualquer outro código fica fora, para não virar tela.

---

## 6. Navegação e rotas

### Estrutura
```
Stack (raiz)
├─ (tabs)                       ← barra inferior
│  ├─ index        Início
│  ├─ projetos     Projetos
│  ├─ publicar     Publicar      (botão central com gradiente)
│  ├─ comunidade   Comunidade
│  └─ perfil       Perfil/conta
├─ projetos/[slug]               detalhe
├─ comunidade/[slug]             perfil público
├─ talentos · entrar · cadastro · sobre · privacidade · termos
└─ Stack.Protected (guard = logado, redirectTo = /entrar)
   ├─ projetos/[slug]/editar
   └─ perfil/editar
```

### Pontos importantes
- **Abas JS** (`expo-router/js-tabs`): aparência idêntica em iOS e Android e controle total do botão
  central. (`NativeTabs` é alternativa futura, ver §21.)
- **Filtros na URL**: Projetos, Comunidade e Talentos leem `useLocalSearchParams` e gravam com
  `router.setParams`. A home abre a aba já filtrada (`router.navigate({ pathname: '/projetos', params: { course } })`)
  e deep links funcionam: `connecthub://projetos?tag=React`.
- **Rotas protegidas**: `Stack.Protected` (API do SDK 58). Sem login, um deep link para editar cai em `/entrar`.
  A tela de edição ainda verifica se o usuário é **autor** do projeto (a API também verifica).
- **Voltar depois do login**: telas que exigem conta mandam `?next=/caminho`. Após entrar, o app fecha
  Entrar/Cadastro (`dismissAll`) e navega para `next` — só se for caminho interno (`safeNext`, §15).
- **Âncora**: `unstable_settings = { anchor: '(tabs)' }` — quem abre um projeto por link ainda tem "voltar" para as abas.
- **Cabeçalho**: no iOS 26+ o SDK 58 deixa o cabeçalho transparente por padrão. O app usa
  `headerTransparent: false` com a cor do tema, e as listas usam `contentInsetAdjustmentBehavior="automatic"`.
- **Rotas tipadas** (`experiments.typedRoutes`): `router.push('/projetos/abc')` é validado pelo TypeScript.
  Os tipos são gerados em `.expo/types` ao rodar `npm start`.
- **Deep links**: scheme `connecthub://` configurado em `app.json`.

---

## 7. Camada de dados

### Cliente HTTP (`src/api/http.ts`)
- Prefixa `API_URL + /api`, envia `Authorization: Bearer <token>` quando há sessão e
  `Content-Type: application/json` só quando há corpo.
- **Timeout de 70 s** (AbortController): a hospedagem gratuita pode levar ~1 min para "acordar".
- Todo erro vira **`ApiError(message, status, details)`**:
  - `status 0` → sem conexão/timeout ("Não foi possível conectar ao servidor…").
  - `4xx/5xx` → mensagem do servidor e `details` por campo (`{ title: 'O título precisa…' }`).
- **401 com token ativo** chama o handler registrado pela sessão (logout local). 401 no login
  (senha errada) **não** derruba nada.
- `assetUrl('/api/images/<id>')` monta a URL absoluta de imagens.

### Endpoints (`src/api/connecthub.ts`)
Um método por rota da OpenAPI: `meta`, `register`, `login`, `me`, `projects`, `project`, `createProject`,
`updateProject`, `deleteProject`, `toggleLike`, `members`, `member`, `updateProfile`, `uploadImage`, `health`.
Os tipos em `src/api/types.ts` espelham os schemas `Project`, `Member`, `Self`, `Session`, `Meta` etc.

### Cache (TanStack Query)
| Dado | Chave | Validade | Observação |
|---|---|---|---|
| Metadados (cursos, anos, tags, habilidades) | `['meta']` | 10 min | igual ao site |
| Lista de projetos | `['projects', filtros]` | 30 s | mantém a lista anterior enquanto o filtro troca |
| Projeto | `['project', slug]` | 30 s | inclui a descrição longa |
| Membros | `['members', filtros]` | 30 s | |
| Membro + projetos | `['member', slug]` | 30 s | |

- Filtros vazios são removidos da chave (`{q:''}` e `{}` compartilham cache).
- **Retry** só para falha de rede e 5xx (até 2 vezes). Erros 4xx não são repetidos.
- **Voltar do segundo plano** atualiza dados vencidos das telas abertas (`focusManager` + `AppState`).
- **Escritas invalidam todo o cache** (mesma regra do site): projetos, curtidas e perfil aparecem em várias listas.
- **Curtida otimista** (`useToggleLike`): o coração muda na hora no detalhe, nas listas e nos perfis;
  se a API falhar, tudo volta ao estado anterior e um aviso aparece. Função pura `applyLike` testada.
- **Login/logout** chamam `resetQueries()`: o campo `liked` depende de quem está logado.

---

## 8. Sessão e autenticação

Implementada em `src/providers/SessionProvider.tsx`. Estados: `loading` → `signedIn` | `signedOut`.

```
Abrir o app
  └─ splash nativa visível; telas NÃO montam (nenhuma consulta sai sem token)
      ├─ sem token salvo ............................ signedOut
      └─ com token
          ├─ cópia local do usuário? → signedIn imediatamente (interface sem espera)
          └─ GET /auth/me em paralelo
               ├─ 200 → atualiza usuário e cópia local
               ├─ 401 → apaga token e cópia → signedOut
               └─ sem rede → mantém sessão se havia cópia local
                               (sem cópia: visitante nesta abertura, token preservado)
  └─ splash some
```

- **Armazenamento**: token e cópia do usuário no **SecureStore** (Keychain no iOS, Keystore no Android).
  O site usa `localStorage`; no celular isso seria texto puro, por isso a troca.
- **Offline**: melhoria em relação ao site, que apagava o token em qualquer falha do `/auth/me`.
  No app a sessão só cai com **401**.
- **Após editar o perfil**, `setUser` atualiza memória e cópia local.
- **Sair**: confirmação, apaga token/cópia e reinicia o cache.

---

## 9. Componentização

A interface é dividida em **três níveis**, do mais genérico ao mais específico:

| Nível | Pasta | Conhece a API? | Exemplo |
|---|---|---|---|
| 1. Design system | `components/ui` | **Não** | `Button`, `Card`, `Chip`, `TextField` |
| 2. Domínio | `components/project`, `member`, `forms`, `brand` | Sim (tipos e hooks) | `ProjectCard`, `LikeButton`, `ImageField` |
| 3. Telas | `src/app` | Via hooks | `projetos.tsx`, `entrar.tsx` |

### Princípios
1. **Uma responsabilidade por componente.** `ProjectCover` só desenha a capa; `ProjectCard` compõe capa + textos + rodapé.
2. **Componentes controlados.** Campos recebem `value` e `onChange…`; o estado mora na tela ou em `useForm`.
3. **Estilo dentro do componente, cor vinda do tema.** Nenhuma cor "solta": tudo vem de `useTheme().colors`
   ou dos tokens. Estilos dependentes do tema usam `useThemedStyles(makeStyles)`.
4. **Acessível por padrão.** O componente define `accessibilityRole`, rótulo e estado; a tela não precisa lembrar.
5. **Estados padronizados.** Toda tela com dados usa `LoadingState`, `ErrorState` e `EmptyState`.
6. **Importação única do design system:** `import { Button, Card } from '@/components/ui'`.

### 9.1 Design system — `src/components/ui`

| Componente | Responsabilidade | Props principais |
|---|---|---|
| `AppText` | Único componente de texto; aplica escala tipográfica e cor do tema; títulos ganham `role=header` | `variant` (`display`,`h1`,`h2`,`h3`,`body`,`bodyStrong`,`small`,`eyebrow`,`label`), `tone` (`ink`,`muted`,`brand`,`danger`,`onBrand`,`white`), `center` |
| `Eyebrow` | Rótulo em maiúsculas acima de títulos | `tone` |
| `Button` | Botão da marca com spinner e estado ocupado | `label`, `variant` (`primary` gradiente, `ghost`, `danger`, `light`, `outlineLight`), `size` (`md`,`sm`), `icon`, `iconFilled`, `loading`, `fullWidth`, `disabled` |
| `Card` | Superfície elevada; vira botão inteiro com `onPress` | `onPress`, `padded`, `accessibilityLabel`, `style` |
| `Chip` | Etiqueta; selecionado = gradiente; sem `onPress` vira só leitura | `label`, `selected`, `onPress`, `size` |
| `ChipGroup` | Seleção única em chips (substitui `<select>`) | `options`, `value`, `onChange`, `allLabel`, `layout` (`scroll`/`wrap`), `toggleable` |
| `TextField` | Campo rotulado com erro, dica e contador; `forwardRef` para pular de campo | `label`, `error`, `hint`, `showCount`, `inputStyle` + props do `TextInput` |
| `FieldGroup` | Rótulo + erro para controles que não são texto (ex.: `ChipGroup`) | `label`, `error`, `children` |
| `SearchBar` | Busca com ícone e botão limpar | `value`, `onChangeText`, `placeholder`, `onSubmit` |
| `Avatar` / `AvatarStack` | Foto ou iniciais com cor derivada do nome; pilha de até 3 | `user`, `size`, `ring`, `overrideUri` |
| `Icon` | Ícones SVG de traço (mesmos do site) | `name`, `size`, `color`, `strokeWidth`, `filled`, `opacity` |
| `BrandGradient` | Gradiente azul → roxo → vermelho (ou cores próprias) | `colors`, `locations`, `style` |
| `Screen` | Contêiner rolável padrão: margens, área segura, pull-to-refresh, teclado | `safeTop`, `onRefresh`, `refreshing`, `keyboard`, `contentStyle` |
| `SectionHeader` | Rótulo + título + contagem + subtítulo | `eyebrow`, `title`, `count`, `subtitle`, `large`, `action` |
| `LoadingState` | Spinner; após 4 s avisa "Acordando o servidor…" | `label` |
| `ErrorState` | Mensagem adequada (offline, 404, genérico) + "Tentar novamente" | `error`, `onRetry` |
| `EmptyState` | Lista vazia com ação opcional | `icon`, `title`, `message`, `actionLabel`, `onAction` |
| `FormAlert` | Erro geral do formulário, anunciado ao leitor de tela | `message` |
| `ListRow` | Linha de menu com ícone e seta | `icon`, `label`, `onPress`, `destructive`, `divider` |
| `Segmented` | Controle segmentado (tema) | `options`, `value`, `onChange` |

### 9.2 Componentes de domínio

| Componente | Pasta | Composto por | O que faz |
|---|---|---|---|
| `ProjectCover` | project | `BrandGradient`, `Icon`, `expo-image` | Capa 16:9: foto ou gradiente do projeto + ícone do curso; selos "Destaque" e curso |
| `ProjectCard` | project | `Card`, `ProjectCover`, `Chip`, `AvatarStack`, `Icon` | Card das listas; o card inteiro abre o projeto; rótulo acessível resume tudo |
| `LikeButton` | project | `Icon`, `useToggleLike`, `useSession`, `useToast` | Curtir com animação e vibração; visitante vai ao login e volta |
| `AuthorRow` | project | `Avatar`, `ContactLinks` | Autor no detalhe, abre o perfil |
| `ProjectForm` | project | `ImageField`, `TextField`, `ChipGroup`, `FormAlert`, `Button`, `useForm` | Mesmo formulário para publicar e editar |
| `MemberCard` | member | `Card`, `Avatar`, `Chip` | Card de membro com faixa colorida pelo nome |
| `ContactLinks` | member | `Icon`, `expo-linking` | Instagram/LinkedIn/E-mail; só o que a pessoa divulgou |
| `ImageField` | forms | `Avatar`/`ProjectCover`, `Button`, `useImageUpload` | Escolher → recortar → enviar → guardar referência |
| `Logo` | brand | `react-native-svg` | Logo do site (favicon) + nome |
| `AuthHeader` / `AuthPrompt` | brand | `BrandGradient`, `Button` | Faixa de marca do login; convite para entrar nas abas Publicar/Perfil |
| `StaticDocScreen` | brand | `Screen`, `AppText` | Corpo das páginas Sobre/Privacidade/Termos (textos em `content/legal.ts`) |

### 9.3 Exemplo de composição — `ProjectCard`
```
ProjectCard (memo)                          ← nível 2, recebe Project
└─ Card onPress → /projetos/:slug           ← nível 1
   ├─ ProjectCover project                  ← nível 2
   │  ├─ BrandGradient (cores do matiz)     ← nível 1
   │  ├─ Image | Icon(curso)                ← nível 1
   │  └─ selos "Destaque" / curso
   └─ corpo
      ├─ AppText small · h3 · label · body  ← nível 1
      ├─ Chip × até 4 tags                  ← nível 1
      └─ rodapé: AvatarStack · autores · Icon(heart) + curtidas
```

### 9.4 Padrões de implementação
- **Estilos com tema**: `const makeStyles = (c: ThemeColors) => StyleSheet.create({...})` declarado fora do
  componente e consumido com `useThemedStyles(makeStyles)` — recalcula só quando o tema muda.
- **`memo`** em itens de lista (`ProjectCard`, `MemberCard`) e em `Icon`.
- **`forwardRef`** em `TextField` para "Próximo" no teclado focar o campo seguinte.
- **Valores animados** criados com `useState(() => new Animated.Value(…))`, não `useRef(...).current`
  (o lint do React Compiler proíbe ler refs durante a renderização).
- **Telas finas**: buscam dados por hooks, tratam os três estados e montam componentes. Lógica reaproveitável
  vira hook (`useForm`, `useManualRefresh`, `useImageUpload`); cálculo vira função pura em `lib/`.

### 9.5 Checklist para criar um componente
1. Decida o nível: genérico (sem API) → `ui/`; ligado a projeto/membro → pasta do domínio.
2. Tipar as props com `interface XProps` e documentar o propósito em 1–2 linhas.
3. Cores só do tema/tokens; espaçamentos de `spacing`; textos com `AppText`.
4. Definir `accessibilityRole`, rótulo e estado (`selected`, `disabled`, `busy`).
5. Se for de `ui/`, exportar em `components/ui/index.ts`.
6. Se tiver lógica não visual, extrair para `lib/` e testar em `__tests__/`.

---

## 10. Design system e tema

### Tokens (`src/theme/tokens.ts`)
Espelham as variáveis CSS do site (`:root` em `styles.css`).

| Token | Claro | Escuro |
|---|---|---|
| `bg` | `#f6f7ff` | `#0b0d1f` |
| `surface` | `#ffffff` | `#151933` |
| `ink` (texto) | `#12142b` | `#eff0fc` |
| `muted` | `#5a5e82` | `#a2a6cc` |
| `line` | `#e0e3f6` | `#272b52` |
| `brand` | `#3a3fd9` | `#9aa5ff` |
| `brandSoft` (fundo de chip) | `#eceeff` | `#1d2248` |
| `danger` | `#d1203a` | `#ff5c74` |

Marca (iguais nos dois temas): azul `#1f4bd8`, roxo `#7b3ff2`, vermelho `#e0243f`; gradiente nessa ordem.

- **Espaçamento** (múltiplos de 4): `xxs 4 · xs 8 · sm 12 · md 16 · lg 20 · xl 24 · xxl 32 · xxxl 40`.
- **Raios**: `sm 10 · md 12 · lg 18 · xl 24 · pill 999`.
- **Tipografia** (fonte do sistema, como o site): `display 32/800`, `h1 26/800`, `h2 21/800`, `h3 17/700`,
  `body 15`, `small 13`, `eyebrow 12/700`, `label 14/600`.

### Tema claro/escuro
`ThemeProvider` segue o aparelho por padrão (`system`) e permite forçar `light`/`dark` na aba Perfil.
A escolha fica no AsyncStorage. A cor da janela nativa (`expo-system-ui`) e a barra de status acompanham o tema.

### Cores derivadas (paridade com o site)
`hueOf(nome)` e `brandHue(n)` foram portadas do site, então **cada pessoa e projeto têm a mesma cor no site e no app**
(testado com valores calculados pelo código original). A faixa fica entre 220° (azul) e 349° (vermelho).

### Ícones
Os mesmos desenhos SVG do site (família Lucide) em `components/ui/Icon.tsx`, renderizados com `SvgXml`,
sem fonte de ícones. Um ícone por curso (`COURSE_ICON`). Use `opacity` em vez de cores `rgba()`, que o `SvgXml` ignora.

---

## 11. Formulários e validação

`useForm` (`src/hooks/useForm.ts`) é o equivalente do `bindForm()` do site:

```tsx
const form = useForm({ email: '', password: '' });
<TextField value={form.values.email} onChangeText={form.set('email')} error={form.fieldErrors.email} />
<FormAlert message={form.formError} />
<Button loading={form.submitting} onPress={() => form.submit(async (v) => { await login.mutateAsync(v); })} />
```

- **A validação oficial é a do servidor.** Quando a API responde `{ error, details }`, cada mensagem aparece
  embaixo do seu campo e a mensagem geral no topo. Editar o campo apaga o erro dele.
- Limites de caracteres iguais aos do servidor (`maxLength`): título 80, subtítulo 120, resumo 300,
  descrição 4000, bio 300, link 500 — com contador onde o texto é longo.
- Teclado: tipo certo por campo (e-mail, URL), "Próximo" encadeia campos, `autoComplete`/`textContentType`
  para o preenchimento automático de senha do sistema.
- `KeyboardAvoidingView` (via `Screen keyboard`) mantém o campo visível acima do teclado.

---

## 12. Fotos (perfil e capa)

Fluxo (`useImageUpload` + `lib/image.ts`), igual em espírito ao `toDataUrl()` do site:

```
Galeria (expo-image-picker)
  └─ avatar: editor quadrado nativo · capa: sem editor (o do iOS só faz quadrado)
→ planCrop(): recorte central na proporção (1:1 ou 16:9), sem ampliar
→ expo-image-manipulator: crop + resize (320×320 ou 1280 de largura)
→ JPEG com qualidade 0.82, reduzindo 0.1 até caber em 430 KB (limite da API: 450 KB)
→ POST /api/images { data: "data:image/jpeg;base64,…" }   (a foto sobe na hora)
→ o formulário guarda só "/api/images/<uuid>"; a prévia usa o arquivo local
```
- Enquanto envia, o botão de salvar fica travado ("Aguarde o envio da foto…").
- "Remover" limpa o campo; ao salvar, o **servidor** apaga a imagem antiga.
- JPEG em vez de WebP: suporte de codificação garantido em iOS e Android; a API aceita os dois.
- Permissão: só a galeria. Texto exibido no iOS definido no plugin `expo-image-picker` (`app.json`).

---

## 13. Acessibilidade

- Papéis e estados em todos os controles: `button`, `link`, `header`, `radiogroup`, `alert`, `progressbar`;
  `selected` (chips, curtida), `disabled`/`busy` (botões em envio).
- Cards inteiros tocáveis têm **rótulo resumido** (ex.: "Agenda ETEC, Desenvolvimento de Sistemas, por Lucas…, 7 curtidas").
- Erros de campo e do formulário usam `accessibilityLiveRegion`; avisos (toasts) são anunciados com
  `AccessibilityInfo.announceForAccessibility`.
- Avatares e imagens decorativas ficam ocultos ao leitor de tela; capas têm descrição.
- Áreas de toque de pelo menos ~40 px (`hitSlop` nos controles pequenos); fonte de campo 16 px.
- Contraste: paleta do site; no escuro, `brand` e `danger` foram clareados para legibilidade.

---

## 14. Desempenho

- Listas com `FlatList` (`initialNumToRender`, `windowSize`) e itens `memo`.
- Busca com **debounce de 350 ms** e `placeholderData` (a lista anterior fica visível enquanto o filtro carrega).
- Cache de 30 s/10 min, deduplicação de requisições iguais e imagens com cache em memória e disco (`expo-image`).
- A API já entrega listas sem a descrição longa e com gzip/ETag.
- Fotos reduzidas no aparelho antes do envio (uma foto de câmera de vários MB vira dezenas de KB).
- Animações com `useNativeDriver` (toast, curtida).
- Sem o fundo animado em canvas do site: no celular ele custaria bateria sem ganho de uso (ver §19).

---

## 15. Segurança e privacidade

| Tema | Medida |
|---|---|
| Token | SecureStore (Keychain/Keystore), nunca em texto puro; apagado no logout e em 401 |
| E-mail de login | Nunca exibido a terceiros (a API não o envia em dados públicos); na aba Perfil aparece só para o dono, marcado como privado |
| Links de projeto | `safeHttpUrl` aceita só `http(s)` — bloqueia `javascript:`, `intent:`, `file:` |
| Redirecionamento pós-login | `safeNext` aceita só caminhos internos (bloqueia `//host` e URLs) |
| Imagens | Tipo e tamanho validados pelo servidor pelos bytes reais; o app só envia JPEG reduzido |
| Permissões | Apenas galeria de fotos; câmera e microfone desativados no plugin |
| Variáveis | `EXPO_PUBLIC_*` vão no bundle: só a URL pública da API, nenhum segredo |
| Privacidade | Texto da política atualizado com o armazenamento seguro e o uso da galeria |

---

## 16. Testes

| Suíte | Arquivo | Qtde | O que cobre |
|---|---|---|---|
| Lógica pura | `__tests__/lib.test.ts` | 15 | Paridade de cores/iniciais com o site, listas, query string, contatos, `safeHttpUrl`, `safeNext`, recorte de imagem |
| Cliente HTTP e sessão | `__tests__/http.test.ts` | 11 | URL e cabeçalhos, corpo JSON, `ApiError` com detalhes, falha de rede, 401 com/sem token, 204, slug codificado, `assetUrl`, curtida otimista, cópia local corrompida |
| Componentes | `__tests__/components.test.tsx` | 7 | `Button` (toque, ocupado), `ChipGroup` (seleção, desmarcar), `TextField` (contador, erro), `useForm` (erros da API nos campos), `ProjectCard` (conteúdo e navegação) |
| **Contrato com a API real** | `__tests__/integration/api.contract.test.ts` | 11 | Fluxo completo contra o back-end: meta, login, filtros, validação, upload de JPEG real, publicar, curtir, editar, perfil/contatos, excluir (e a imagem apagada) |

```bash
npm test                                                            # 33 testes
# contrato: suba a API de teste (dados em memória) e rode
SEED_DEMO=true PORT=3010 npm start                                  # no connecthub-backend
CONNECTHUB_API_URL=http://localhost:3010 npm run test:contract      # 11 testes
```
O teste de contrato **cria e apaga dados**: use sempre uma API de teste. Ele usa `undici` porque o preset do
React Native substitui o `fetch` global por um mock.

---

## 17. Qualidade de código

- `npm run typecheck`: TypeScript estrito; com rotas tipadas, cada `router.push`/`Link` é verificado.
- `npm run lint`: `eslint-config-expo` com as regras do React Compiler (`react-hooks/refs`,
  `set-state-in-effect`), além de `import/no-duplicates`, `react/display-name` etc.
- Comentários em português explicam **o porquê** (decisões e regras de negócio), não o óbvio.
- Paridade intencional com o site indicada nos comentários (ex.: "mesma regra do servidor", "igual ao site").

---

## 18. Build e publicação

### Identidade do app (`app.json`)
- Nome **ConnectHub**, scheme `connecthub`, orientação retrato, tema automático.
- Pacote/Bundle ID: `br.etec.camargoaranha.connecthub` (troque se a escola tiver outro domínio).
- Ícones e splash gerados a partir do logo SVG do site (`assets/`), incluindo ícone adaptativo e monocromático do Android.

### Expo Go × development build
Todos os módulos nativos usados fazem parte do Expo Go, então dá para desenvolver nele. Para builds
de distribuição e para depurar como um app real, use o perfil `development` (já inclui `expo-dev-client`).

### EAS (`eas.json`)
| Perfil | Uso | Saída |
|---|---|---|
| `development` | Desenvolvimento com dev client | build interno |
| `preview` | Testes com a turma/professores | **APK** Android instalável e build interno iOS |
| `production` | Lojas (Google Play / App Store) | AAB / IPA, versão incrementada automaticamente |

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android     # gera APK para instalar
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest update --branch production                     # atualização OTA (só JS/assets)
```
Antes do primeiro build, troque `https://SUA-API.onrender.com` em `eas.json` pela URL real da API.

---

## 19. Decisões técnicas

| Decisão | Alternativas | Motivo |
|---|---|---|
| **Expo Router** | React Navigation manual | Rotas = arquivos (igual às URLs do site), deep links e rotas tipadas sem configuração |
| **Abas JS** | `NativeTabs` | Mesmo visual nos dois sistemas e botão "Publicar" personalizado |
| **TanStack Query** | Cache manual (como o site) | Retry, deduplicação, atualização otimista e foco do app prontos e testados |
| **StyleSheet + tokens** | Tailwind/NativeWind, styled-components | Zero dependência, desempenho nativo, tokens espelham o CSS do site |
| **Chips no lugar de `<select>`** | Picker nativo | Opções curtas (5 cursos, 3 anos): um toque em vez de abrir um seletor |
| **SecureStore para token** | AsyncStorage | Token é credencial; armazenamento cifrado do sistema |
| **JPEG no upload** | WebP | Codificação garantida nas duas plataformas; tamanho já fica muito abaixo do limite |
| **Ícones via SvgXml** | Pacote de ícones/fontes | Reaproveita os desenhos do site sem fonte extra |
| **Sem fundo animado** | Portar o canvas do site | Custo de bateria/GPU sem ganho; o hero usa gradiente da marca |
| **Edição de perfil em tela própria** | Painel inline (site) | Formulário longo fica melhor em tela cheia com teclado |

---

## 20. Diferenças em relação ao site

- Navegação por **abas** com botão central **Publicar**; menu do site virou a aba **Perfil**.
- **Puxar para atualizar** em todas as listas e detalhes.
- **Curtida otimista** com vibração; no site o número só muda após a resposta.
- **Sessão resiliente offline** (só cai com 401).
- **Tema** escolhido no app (Sistema/Claro/Escuro).
- Contatos abrem **Instagram/LinkedIn/Mail** nativos; "Abrir projeto" usa o navegador do sistema dentro do app.
- Sem modo "leve" e sem fundo animado (não fazem sentido no app).

---

## 21. Limitações conhecidas e próximos passos

- **Paginação**: a API devolve listas completas. Com muitos projetos, adicionar `?page`/`?limit` na API e
  `useInfiniteQuery` no app.
- **Token sem expiração/refresh**: herdado da API (HMAC próprio). Ao migrar para Java/JWT (README do back-end),
  ajustar só `src/api/http.ts` e `SessionProvider`.
- **Cache offline persistente**: hoje o cache vive em memória. Pode ser persistido com
  `@tanstack/query-async-storage-persister`.
- **Notificações** (curtidas em seus projetos) exigiriam endpoint novo + `expo-notifications`.
- **Universal links** (`https://site/projetos/x` abrir o app): configurar domínio associado quando o site tiver URL fixa.
- **`NativeTabs`** (abas nativas com Liquid Glass no iOS 26+) pode substituir as abas JS no futuro.
- **Verificações não executadas neste ambiente**: compilação nativa completa (Gradle/Xcode) e `expo-doctor`
  (precisa de acesso à api.expo.dev). Foram executados: typecheck, lint, 33 testes, 11 testes de contrato com a API
  real, `expo export` (bundles iOS/Android), `expo prebuild` (projetos nativos gerados) e verificação visual das telas.

---

## 22. Guia rápido para contribuir

**Nova tela**
1. Crie o arquivo em `src/app/` (o caminho vira a rota).
2. Busque dados com um hook de `src/hooks/queries.ts` (crie a chave em `queryKeys`).
3. Trate `isPending` → `LoadingState`, `isError` → `ErrorState`, lista vazia → `EmptyState`.
4. Monte com componentes de `@/components/ui` e de domínio. Se a tela precisar de login, coloque-a dentro do
   `Stack.Protected` em `src/app/_layout.tsx`.

**Novo endpoint**
1. Tipos em `src/api/types.ts` (copie do `openapi.yaml`).
2. Método em `src/api/connecthub.ts`.
3. Hook em `queries.ts` (leitura) ou `mutations.ts` (escrita, invalidando o cache).
4. Teste em `__tests__/http.test.ts` e, se possível, no contrato.

**Antes de abrir um PR**
```bash
npm run typecheck && npm run lint && npm test
```
