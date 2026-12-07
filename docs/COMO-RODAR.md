# Como rodar o ConnectHub (passo a passo para a escola)

Guia para rodar o projeto em um computador que **só tem o VS Code**.
No fim você terá o app abrindo **no navegador** e, se a rede deixar, **no celular pelo Expo Go**.

O projeto tem duas partes, que ficam **no mesmo repositório** e precisam estar rodando ao mesmo tempo:

| Parte | Pasta | O que faz | Porta |
|---|---|---|---|
| API (back-end) | `connecthub-mobile/backend` | Guarda usuários, projetos, curtidas e fotos | 3000 |
| App (mobile) | `connecthub-mobile` | As telas que a pessoa usa | 8081 |

---

## 0. Antes de sair de casa

- [ ] O projeto `connecthub-mobile` (que já inclui a pasta `backend`) precisa estar no GitHub atualizado **ou** num pendrive.
  - No pendrive, **não copie as pastas `node_modules`** (a da raiz e a de `backend`): são enormes e são recriadas com `npm install`.
- [ ] No celular, instale o **Expo Go** (Play Store ou App Store).
- [ ] (Opcional, mas recomendado) Baixe o instalador do Node.js em casa e leve no pendrive, caso a internet da escola seja lenta: https://nodejs.org → versão **LTS**.

---

## 1. Instalar o Node.js

O Node.js é o programa que roda JavaScript fora do navegador. O `npm`, que instala as bibliotecas, vem junto com ele.
O Expo deste projeto pede **Node 22.13 ou mais novo** (o recomendado é o **24 LTS**).

Primeiro veja se já está instalado. No VS Code, abra o terminal (**Terminal → Novo Terminal**, ou `` Ctrl + ` ``) e rode:

```powershell
node -v
```

Se aparecer `v22.13` ou maior (ex.: `v24.15.0`), **pule para o passo 2**.

### 1A. Se você tem permissão de administrador

1. Abra https://nodejs.org e baixe a versão **LTS** (o instalador `.msi`).
2. Instale com "Next, Next, Finish".
3. **Feche e abra o VS Code de novo** (senão o terminal não enxerga o Node).
4. Confira com `node -v`.

### 1B. Se o computador NÃO deixa instalar (sem administrador)

Dá para usar o Node "portátil", sem instalar nada:

1. Em https://nodejs.org/en/download, escolha **Windows** → **Standalone Binary (.zip)** → x64.
2. Extraia o zip em uma pasta sua, por exemplo `C:\Users\SEU_USUARIO\node`.
   Dentro dela tem que ter o arquivo `node.exe` (se ficou uma subpasta tipo `node-v24.x-win-x64`, use o caminho dela).
3. No terminal do VS Code, rode (troque pelo seu caminho):

   ```powershell
   $env:Path = "C:\Users\SEU_USUARIO\node;" + $env:Path
   node -v
   ```

> ⚠️ Esse comando só vale para **aquele terminal**. Em todo terminal novo, rode a linha `$env:Path = ...` de novo.

### Erro comum: "a execução de scripts foi desabilitada neste sistema"

Se o `npm` der esse erro no PowerShell, rode **uma vez** (não precisa de administrador):

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Se mesmo assim não deixar, troque o terminal do VS Code para **Command Prompt** (setinha ao lado do `+` no painel do terminal) e use os mesmos comandos. Nesse caso, o comando do Node portátil fica `set PATH=C:\Users\SEU_USUARIO\node;%PATH%`.

---

## 2. Pegar o código

**Opção A — GitHub sem Git (mais simples):** no repositório do GitHub, clique em **Code → Download ZIP** e extraia.
**Opção B — Pendrive:** copie a pasta para o computador (ex.: na Área de Trabalho).

A estrutura fica assim:

```
connecthub-mobile/
├── backend/      ← a API
├── src/          ← o app
└── ...
```

No VS Code: **Arquivo → Abrir Pasta** → escolha `connecthub-mobile`.

---

## 3. Subir a API (terminal 1)

No terminal do VS Code:

```powershell
cd backend
npm install
npm run dev
```

Espere aparecer:

```
Dados de demonstração criados.
ConnectHub API em http://localhost:3000 (memória)
```

**Deixe este terminal aberto.** Para testar, abra no navegador: http://localhost:3000/api/health → tem que mostrar `{"status":"ok"}`.

> Os dados ficam **na memória**: tudo que for publicado some quando a API é reiniciada. Os dados de demonstração voltam sozinhos.

---

## 4. Subir o app (terminal 2)

Abra **outro terminal** clicando no **`+`** do painel do terminal (se usou o Node portátil, rode a linha `$env:Path = ...` de novo).
O terminal novo já abre dentro da pasta `connecthub-mobile` (a pasta aberta no VS Code).

```powershell
npm install
npm start
```

- O `npm install` pode demorar alguns minutos na primeira vez (baixa cerca de 1.300 pacotes).
- Se o terminal perguntar *"Port 8081 is being used… Use port 8082 instead?"*, responda **Y**.

Vai aparecer um **QR code** e um menu de teclas.

---

## 5. Abrir no navegador (funciona em qualquer rede) ✅

Com o terminal 2 selecionado, aperte **`w`**. Abre http://localhost:8081.

**Login de teste:** `lucas@exemplo.com` / `connecthub123`

> 💡 Para apresentar, o navegador é o caminho mais garantido: não depende do Wi-Fi da escola.
> Aperte `F12` → ícone de celular (Ctrl+Shift+M) para ver com tamanho de tela de celular.

---

## 6. Abrir no celular (Expo Go)

O celular precisa **enxergar o computador pela rede**. Na escola isso costuma ser bloqueado, então tente na ordem:

### Plano A — Mesmo Wi-Fi

1. Celular e computador no **mesmo Wi-Fi**.
2. Android: abra o Expo Go → **Scan QR code**. iPhone: aponte a câmera para o QR.
3. Se o Windows perguntar se o Node.js pode acessar a rede, clique em **Permitir**.

**Teste rápido:** no navegador do celular, abra `http://IP-DO-PC:3000/api/health`. Para ver o IP, rode `ipconfig` e use o "Endereço IPv4" (ex.: `192.168.0.25`).
Se não abrir, a rede bloqueia aparelhos de conversarem entre si → vá para o Plano B.

### Plano B — Roteador do celular

1. No celular, ligue o **roteador/hotspot** (Ancoragem / Ponto de acesso).
2. Conecte o **computador** nessa rede.
3. Pare o app no terminal 2 (`Ctrl + C`) e rode `npm start` de novo (o IP muda).
4. Escaneie o QR code pelo Expo Go.

> Se o Windows bloquear e você não tiver administrador para clicar em "Permitir", o Plano B também não vai funcionar. Use o navegador (passo 5) ou o Plano C.

### Plano C — API publicada na internet + túnel (funciona em qualquer rede)

Precisa ser preparado **em casa, antes**: publicar a API no Render seguindo o `backend/DEPLOY.md` (no Render, configure o **Root Directory** como `backend`). Você terá uma URL como `https://connecthub-api.onrender.com`.

Na escola:

1. Na pasta `connecthub-mobile`, crie um arquivo `.env` com:

   ```
   EXPO_PUBLIC_API_URL=https://connecthub-api.onrender.com
   ```

2. Rode o app com túnel (se pedir para instalar o `@expo/ngrok`, responda **Y**):

   ```powershell
   npx expo start --go --tunnel
   ```

3. Escaneie o QR code no Expo Go.

> No plano gratuito do Render, a API "dorme" e o primeiro acesso pode levar **até 1 minuto**. O app avisa "Acordando o servidor…". Abra a URL `/api/health` uns minutos antes de apresentar.

---

## 7. Roteiro para testar/apresentar

1. Entrar com `lucas@exemplo.com` / `connecthub123`.
2. **Início**: destaques e atalhos por curso.
3. **Projetos**: buscar por texto, filtrar por curso e por tag.
4. Abrir um projeto → **curtir** (o coração muda na hora).
5. **Publicar** um projeto com foto.
6. Abrir o projeto publicado → **Editar** → depois **Excluir**.
7. **Comunidade** → abrir um perfil → **Talentos**.
8. **Perfil** → Editar perfil (trocar a foto) → trocar o tema claro/escuro → **Sair**.

---

## 8. Problemas comuns

| O que aparece | O que fazer |
|---|---|
| `node` não é reconhecido | O Node não está no PATH. Feche e abra o VS Code (1A) ou rode a linha `$env:Path = ...` (1B). |
| "execução de scripts foi desabilitada" | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` ou use o Command Prompt. |
| `npm install` muito lento ou com erro de rede | Internet da escola bloqueando o npm. Tente o roteador do celular. |
| App mostra **"Sem conexão"** | A API (terminal 1) não está rodando. Confira http://localhost:3000/api/health. |
| API não mostra a mensagem "ConnectHub API em…" | Veja se a pasta `backend` está atualizada (a correção para Windows está em `src/main.js`). |
| "Port 8081 is being used" | Responda **Y** (usa a 8082) ou feche o outro terminal que está rodando o app. |
| Expo Go: "Could not connect" / "Erro ao acessar site" | O celular não alcança o computador: tente o Plano B ou C (passo 6). |
| Expo Go pede para atualizar | Atualize o Expo Go na loja. O projeto usa o **SDK 58**. |
| Tela vermelha de erro | Leia a primeira linha da mensagem. Com o app aberto, aperte `r` no terminal 2 para recarregar. |

**Para parar tudo:** aperte `Ctrl + C` em cada terminal.
