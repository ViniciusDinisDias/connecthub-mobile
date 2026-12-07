# Como funciona o ConnectHub Mobile

Explicação do projeto para **entender e apresentar**: o que cada parte faz, como as partes conversam e o que acontece por trás de cada ação na tela.
(Os detalhes técnicos completos estão em [DOCUMENTACAO.md](DOCUMENTACAO.md). Para rodar, veja [COMO-RODAR.md](COMO-RODAR.md).)

---

## 1. Em uma frase

O ConnectHub é um app onde os alunos da ETEC Camargo Aranha **publicam seus projetos**, **curtem** os projetos dos colegas e **encontram pessoas** de outros cursos para colaborar.

---

## 2. As duas peças do sistema

```
┌──────────────────────────┐        HTTP + JSON         ┌──────────────────────────┐
│   APP (connecthub-mobile)│  ───── pedido ───────────▶ │  API (pasta backend)     │
│   telas, botões, cache   │  ◀──── resposta ────────── │  regras, login, dados    │
│   Expo / React Native    │                            │  Node.js                 │
└──────────────────────────┘                            └────────────┬─────────────┘
                                                                     │
                                                        memória (teste) ou PostgreSQL
```

- O **app** só mostra as telas e manda pedidos. Ele **não guarda os dados de todo mundo**.
- A **API** recebe os pedidos (ex.: "me dá a lista de projetos"), aplica as regras (ex.: "só o autor pode editar") e responde em **JSON**.
- Um mesmo app roda em **Android, iPhone e navegador**, porque usa React Native + Expo.

Exemplo de conversa:

```
App → GET  http://localhost:3000/api/projects?course=Nutrição
API → 200  [ { "title": "Cardápio Saudável", "likes": 12, ... }, ... ]
```

---

## 3. Tecnologias e por que foram escolhidas

| Tecnologia | Para que serve | Por que usamos |
|---|---|---|
| **React Native** | Criar telas com componentes (`<View>`, `<Text>`) | Um código só para Android e iPhone |
| **Expo (SDK 58)** | Kit de ferramentas em volta do React Native | Roda no celular pelo **Expo Go**, sem Android Studio/Xcode; também roda na **web** |
| **TypeScript** | JavaScript com tipos | O editor avisa erros antes de rodar (ex.: campo com nome errado) |
| **Expo Router** | Navegação entre telas | **Cada arquivo em `src/app/` vira uma tela/rota** |
| **TanStack React Query** | Buscar dados da API e guardar em **cache** | Não busca a mesma coisa toda hora; atualiza sozinho |
| **expo-secure-store** | Guardar o token de login | Fica criptografado no aparelho (Keychain/Keystore) |
| **expo-image-picker / image-manipulator** | Escolher foto e recortar/comprimir | Uma foto de 4 MB vira ~80 KB antes de enviar |
| **Jest + Testing Library** | Testes automáticos | Garante que nada quebrou ao mudar o código |

---

## 4. Organização das pastas

```
src/
├── app/          TELAS. Cada arquivo é uma rota (Expo Router)
│   ├── _layout.tsx        layout raiz: providers + navegação em pilha
│   ├── (tabs)/            as 5 abas: Início, Projetos, Publicar, Comunidade, Perfil
│   ├── projetos/[slug]/   detalhe e edição de um projeto ([slug] = parte variável da URL)
│   ├── comunidade/[slug]  perfil público de um membro
│   ├── entrar.tsx / cadastro.tsx
│   └── talentos.tsx, sobre.tsx, termos.tsx, privacidade.tsx
├── components/   PEDAÇOS DE TELA reutilizáveis
│   ├── ui/                "design system": Button, Card, TextField, Chip, Avatar...
│   ├── project/           ProjectCard, LikeButton, ProjectForm...
│   └── member/, brand/, forms/
├── hooks/        LÓGICA reutilizável (buscar dados, formulários, upload)
├── api/          COMUNICAÇÃO com a API (http.ts, connecthub.ts, types.ts)
├── providers/    ESTADO GLOBAL: sessão, tema, avisos (toast)
├── lib/          FUNÇÕES PURAS: formatar data, montar links, recortar imagem
├── theme/        CORES, espaçamentos e fontes
├── content/      TEXTOS fixos (home, termos, privacidade)
└── config/       URL da API e tempos limite
```

**Regra de ouro:** cada camada só fala com a de baixo.

```
Tela (app/)  →  Hook (hooks/)  →  Cliente da API (api/)  →  fetch  →  API
     ↑
Componentes (components/) só desenham o que recebem
```

Assim, **nenhuma tela chama `fetch` diretamente**. Se a API mudar de endereço ou de linguagem, só a pasta `api/` muda.

---

## 5. O caminho de um pedido (do botão até a API)

Exemplo: a tela de Projetos precisa da lista.

1. **Tela** — [src/app/(tabs)/projetos.tsx](../src/app/(tabs)/projetos.tsx)
   ```ts
   const projects = useProjects({ q, course, tag });
   ```
2. **Hook** — [src/hooks/queries.ts](../src/hooks/queries.ts): usa o React Query, que olha o cache e só chama a API se precisar.
   ```ts
   useQuery({ queryKey: ['projects', filtros], queryFn: () => api.projects(filtros) })
   ```
3. **Cliente da API** — [src/api/connecthub.ts](../src/api/connecthub.ts): sabe qual é a rota.
   ```ts
   projects: (filters) => request('GET', `/projects?q=...`)
   ```
4. **HTTP** — [src/api/http.ts](../src/api/http.ts): faz o `fetch`, coloca o token, controla o tempo limite e transforma erros em `ApiError`.
5. A resposta volta e o React Query entrega para a tela, que tem três estados possíveis:
   - `isPending` → mostra `<LoadingState />` (spinner)
   - `isError` → mostra `<ErrorState />` com "Tentar novamente"
   - dados → desenha a lista de `<ProjectCard />`

---

## 6. Os fluxos principais, passo a passo

### 6.1 Abrir o app (a pessoa continua logada?)

Arquivo: [src/providers/SessionProvider.tsx](../src/providers/SessionProvider.tsx)

1. A **splash** (tela de abertura) fica na tela enquanto o app verifica a sessão.
2. O app lê do armazenamento seguro o **token** e a **cópia do usuário**.
3. Sem token → status `signedOut` (visitante).
4. Com token → mostra o app **na hora** com a cópia salva e, em segundo plano, chama `GET /auth/me` para confirmar.
5. Se a API responder **401** (token vencido), a sessão é encerrada sozinha.
6. Sem internet, a pessoa continua logada com a cópia salva.

### 6.2 Login

Arquivo: [src/app/entrar.tsx](../src/app/entrar.tsx)

1. A pessoa digita e-mail e senha. O hook `useForm` guarda os valores.
2. Ao tocar em **Entrar**: `POST /auth/login`.
3. A API devolve `{ token, user }`.
4. `signIn` guarda o token (no aparelho e na memória) e **limpa o cache**, porque o "curtido por mim" muda dependendo de quem está logado.
5. A partir daí, **todo pedido leva o cabeçalho** `Authorization: Bearer <token>`.
6. Se veio de uma ação (ex.: tentou curtir sem login), volta para ela (parâmetro `?next=`).

### 6.3 Erros de formulário

Arquivo: [src/hooks/useForm.ts](../src/hooks/useForm.ts)

A API responde erros num formato padrão:

```json
{ "error": "Verifique os campos.", "details": { "title": "Use pelo menos 3 caracteres." } }
```

- `error` aparece **no topo** do formulário (`<FormAlert>`).
- Cada item de `details` aparece **embaixo do campo** certo.
- Ao digitar no campo, o erro dele some.

Por isso **a validação "de verdade" é sempre a do servidor**: o app nunca confia só em si mesmo.

### 6.4 Buscar e filtrar

Arquivos: [projetos.tsx](../src/app/(tabs)/projetos.tsx), [useDebouncedValue.ts](../src/hooks/useDebouncedValue.ts)

- Os filtros ficam **na URL** (`/projetos?course=Nutrição&tag=React`). Assim a home consegue abrir a aba já filtrada.
- A busca usa **debounce**: espera a pessoa parar de digitar por 350 ms antes de buscar. Sem isso, digitar "agenda" faria 6 pedidos.
- Enquanto o filtro novo carrega, a lista anterior continua na tela (`keepPreviousData`).

### 6.5 Curtir (atualização otimista) ❤️

Arquivo: [src/hooks/mutations.ts](../src/hooks/mutations.ts) → `useToggleLike`

O coração muda **antes** da API responder, para o app parecer instantâneo:

1. **onMutate**: tira uma "foto" do cache e inverte a curtida em todas as telas (detalhe, listas, perfis).
2. Envia `POST /projects/:slug/like`.
3. **onError**: se falhar, devolve a "foto" (o coração volta).
4. **onSuccess**: usa o número oficial do servidor, caso outra pessoa tenha curtido junto.

Visitante que toca no coração vai para o login e depois volta para o projeto.

### 6.6 Publicar um projeto com foto

Arquivos: [ProjectForm.tsx](../src/components/project/ProjectForm.tsx), [useImageUpload.ts](../src/hooks/useImageUpload.ts), [image.ts](../src/lib/image.ts)

1. A pessoa escolhe uma foto na galeria.
2. O app **recorta no centro** em 16:9 (capa) ou 1:1 (avatar), **reduz** (1280×720 / 320×320) e **comprime** em JPEG até ficar abaixo de 430 KB.
3. A foto é enviada **na hora**: `POST /images` → a API devolve `/api/images/<id>`.
4. O formulário guarda só esse **endereço**, não a imagem. O botão "Publicar" fica travado enquanto a foto sobe.
5. Ao publicar: `POST /projects` → o projeto entra no cache, todas as listas são atualizadas e o app abre a página do projeto novo.

### 6.7 Editar e excluir

- Só aparece para os **autores** (o app compara o id do usuário com os autores, e a API confere de novo).
- **Excluir** pede confirmação: no celular usa o `Alert` nativo; na web, o `confirm()` do navegador ([src/lib/confirm.ts](../src/lib/confirm.ts)), porque o `Alert` não funciona na web.

### 6.8 Tema claro/escuro

Arquivo: [src/providers/ThemeProvider.tsx](../src/providers/ThemeProvider.tsx)

- Três opções: **Sistema** (segue o celular), **Claro** e **Escuro**. A escolha fica salva.
- Nenhum componente usa cor "solta": tudo vem de [src/theme/tokens.ts](../src/theme/tokens.ts). Trocar o tema troca a paleta inteira.

---

## 7. Conceitos de React que aparecem no código

| Conceito | O que é | Exemplo no projeto |
|---|---|---|
| **Componente** | Função que devolve um pedaço de tela | `function Button({ label }) { return <Pressable>...` |
| **Props** | "Parâmetros" que um componente recebe | `<Button label="Salvar" variant="ghost" />` |
| **Estado (`useState`)** | Valor que, quando muda, redesenha a tela | `const [busy, setBusy] = useState(false)` |
| **Efeito (`useEffect`)** | Código que roda depois de desenhar (timers, ler dados salvos) | Ler o tema salvo ao abrir o app |
| **Hook** | Função `useAlgo` que junta lógica reutilizável | `useForm`, `useProjects`, `useSession` |
| **Contexto / Provider** | Compartilhar um valor com o app inteiro sem passar por props | `SessionProvider` entrega o usuário para qualquer tela |
| **`useMemo` / `useCallback` / `memo`** | Evitar recálculos e redesenhos desnecessários | `MemberCard` com `memo` em listas grandes |
| **Rota dinâmica `[slug]`** | Parte variável da URL | `/projetos/agenda-etec` → `slug = "agenda-etec"` |
| **Cache** | Guardar respostas para reaproveitar | Listas valem 30 s; cursos/tags valem 10 min |
| **Token** | "Crachá" que prova quem está logado | Vai em `Authorization: Bearer ...` |

A ordem dos providers no [AppProviders.tsx](../src/providers/AppProviders.tsx) importa:

```
Tema → Área segura → Cache (React Query) → Sessão → Avisos (toast) → telas
```

A sessão fica **dentro** do cache porque, ao entrar/sair, ela limpa o cache.

---

## 8. Diferenças entre celular e web

| Assunto | Celular | Web |
|---|---|---|
| Onde fica o token | SecureStore (criptografado) | AsyncStorage (localStorage) |
| Confirmação de excluir/sair | `Alert` nativo | `window.confirm()` |
| Vibração ao curtir | Sim (expo-haptics) | Ignorada |
| Endereço da API em desenvolvimento | IP do computador que roda o `expo start` | `localhost` |

O código decide com `Platform.OS === 'web'`.

---

## 9. Segurança (o que o app faz para proteger)

- **Senha nunca fica no app**: só o token, e no armazenamento seguro.
- **Token vencido** (401) → logout automático.
- **E-mail de login nunca aparece** para outras pessoas; só o e-mail de contato, se a pessoa quiser.
- **Links externos**: só abre `http://` ou `https://` (`safeHttpUrl`), bloqueando `javascript:` e similares.
- **Redirecionamento depois do login** (`?next=`): só aceita caminhos internos do app (`safeNext`), para ninguém mandar o usuário para um site falso.
- **Fotos**: o servidor confere o tipo real do arquivo e o tamanho máximo.

---

## 10. Testes

```powershell
npm test               # 33 testes: componentes, cliente HTTP e funções puras
npm run typecheck      # confere os tipos do TypeScript
npm run lint           # confere o padrão do código
```

Teste de contrato (com a API rodando): percorre o fluxo inteiro contra a API real.

```powershell
$env:CONNECTHUB_API_URL="http://localhost:3000"; npm run test:contract
```

---

## 11. Perguntas que podem fazer na apresentação

**Por que React Native e não um app nativo em Kotlin/Swift?**
Um código só para Android, iPhone e web. Para um projeto escolar com prazo, é muito mais produtivo.

**O que é o Expo Go?**
Um app pronto que roda o nosso código sem precisar gerar um instalador (APK). Lê o QR code e baixa o JavaScript do computador.

**Onde ficam os dados?**
Na API. O app só guarda o token, uma cópia do usuário e a preferência de tema. Em desenvolvimento a API usa memória; em produção, PostgreSQL.

**Como o app sabe se a pessoa está logada?**
Pelo token salvo. Ao abrir, ele confirma com `GET /auth/me`. Se a API responder 401, desloga.

**O que acontece se a internet cair?**
Os pedidos têm tempo limite e viram um erro "Sem conexão" com botão "Tentar novamente". Quem já estava logado continua logado.

**Por que a curtida aparece na hora?**
Atualização otimista: muda o cache antes da resposta e desfaz se der erro.

**Por que comprimir a foto no celular?**
Economiza internet e espaço no servidor (limite de 450 KB). Uma foto de 4 MB vira ~80 KB.

**Como as telas são criadas?**
Pelo Expo Router: criar `src/app/talentos.tsx` já cria a rota `/talentos`. Pastas com `[slug]` criam rotas com partes variáveis.

**Se a API for reescrita em Java, o app muda?**
Não. O app segue o contrato da API (`docs/openapi.yaml` do back-end). Mantendo o contrato, só a URL muda.
