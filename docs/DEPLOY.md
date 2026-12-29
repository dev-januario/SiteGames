# Como publicar no Render (teste em produção, grátis)

Este guia ensina, passo a passo, como colocar a loja **no ar na internet**, de
graça, para você testar. Foi escrito para ser seguido sem pressa, clicando e
colando.

> **O que você vai ter no final:** um endereço tipo
> `https://sitegames.onrender.com` onde **a loja e o sistema rodam juntos** — o
> site, a API, o banco de dados e o painel de administração, tudo no mesmo
> lugar.

---

## Antes de começar: entenda o "juntos"

Você pediu para rodar **front e back juntos**. Fizemos assim:

- **Um único servidor** (Node/Express) que entrega **duas coisas**:
  - o **site** (o que o cliente vê) — na raiz `/`
  - a **API** (o motor) — em `/api/...`
- Ou seja: **1 endereço, 1 deploy, 1 banco de dados**. Não precisa de dois
  serviços.

> ℹ️ **Por que não no Vercel?** O Vercel não deixa o banco SQLite persistente
> (os dados sumiriam) nem mantém as notificações em tempo real. Por isso usamos
> o **Render**, que roda um servidor de verdade.

---

## ⚠️ Aviso importante sobre o plano grátis

No plano **free** do Render, o disco é **temporário**. Isso significa:

- A cada novo deploy (ou quando o serviço reinicia), o banco volta ao começo
  (admin + 4 produtos de exemplo).
- O serviço "dorme" após ~15 minutos sem uso. O próximo acesso demora ~30
  segundos para acordar. **Isso é normal no plano grátis.**

Para **apenas testar**, o plano grátis serve perfeitamente. Quando quiser dados
permanentes, veja a seção [Deixar os dados permanentes](#deixar-os-dados-permanentes-opcional).

---

## Passo 1 — Colocar o código no GitHub

O projeto precisa estar no GitHub para o Render conseguir ler.

No terminal, dentro da pasta do projeto:

```bash
cd "/home/aly_januario/Área de Trabalho/Estudos/SiteGames"
git add -A
git commit -m "chore: preparar deploy (front+back juntos)"
```

Agora crie um repositório **vazio** no GitHub (pode ser **privado**):

1. Acesse **github.com** → botão **+** (canto superior direito) → **New repository**.
2. **Repository name:** `sitegames`
3. Marque **Private**.
4. **Não** marque "Add a README" nem "Add .gitignore" (o projeto já tem).
5. Clique em **Create repository**.

O GitHub vai mostrar comandos. Use estes (troque `SEU-USUARIO`):

```bash
git remote add origin https://github.com/SEU-USUARIO/sitegames.git
git branch -M main
git push -u origin main
```

> 🔒 **Fique tranquilo:** o arquivo `.gitignore` impede que `node_modules/`,
> `dist/`, `backend/data/` (o banco) e `.env` (segredos) sejam enviados.

---

## Passo 2 — Criar a conta no Render

1. Acesse **render.com**.
2. Clique em **Get Started** e entre **com a sua conta do GitHub** (é mais
   rápido).
3. Autorize o Render a ver os seus repositórios.

---

## Passo 3 — Criar o serviço (o jeito mais fácil: Blueprint)

O projeto já tem um arquivo `render.yaml` que configura tudo sozinho.

1. No painel do Render, clique em **New +** → **Blueprint**.
2. Escolha o repositório **sitegames**.
3. O Render vai ler o `render.yaml` e mostrar o serviço **sitegames**.
4. Clique em **Apply** / **Create**.

> Se preferir **não** usar o Blueprint (ou se ele não aparecer), siga o
> **Passo 3-B** abaixo.

### Passo 3-B — Criar manualmente (Web Service)

1. **New +** → **Web Service**.
2. Conecte o repositório **sitegames**.
3. Preencha:

| Campo | Valor |
|---|---|
| **Name** | `sitegames` |
| **Region** | `Oregon` (ou `Ohio`) |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | `npm install && npm run build && npm --prefix backend install && npm --prefix backend run build` |
| **Start Command** | `npm run seed:prod && npm run start:prod` |
| **Health Check Path** | `/api/health` |
| **Instance Type** | `Free` |

4. Em **Environment**, adicione as variáveis da próxima seção.
5. Clique em **Create Web Service**.

---

## Passo 4 — Variáveis de ambiente

No Render, vá em **seu serviço → Environment** e confirme/adicione:

| Chave | Valor | Para que serve |
|---|---|---|
| `APP_ENV` | `prd` | Diz que é produção (faz o servidor entregar o site + API). |
| `JWT_SECRET` | *uma frase longa e aleatória* | Segredo do login. **Não** use o do exemplo. |
| `NODE_VERSION` | `24` | Versão do Node. Se der erro de `node:sqlite`, troque para `26`. |
| `PAYMENT_PROVIDER` | `mock` | Pagamento simulado (ainda não temos gateway). |
| `CORS_ORIGIN` | `*` | Libera o acesso (ajuste depois para a URL final, se quiser). |

> Se você usou o **Blueprint**, o `JWT_SECRET` já vem gerado automaticamente e o
> `APP_ENV=prd` já está definido. Só confira.

---

## Passo 5 — Esperar o deploy e testar

1. O Render vai **buildar** (instalar, compilar o site e o motor) e **subir**.
   Isso leva alguns minutos. Espere o status ficar **Live** (verde).
2. Abra a URL que o Render mostrar (algo como
   `https://sitegames.onrender.com`).
3. Teste na ordem:
   - A **loja abre** com os produtos? ✅
   - Clique em **Entrar** → use `admin_games_shop` / `games_shop#33`.
   - Apareceu o botão **Admin** (escudo) no topo? ✅
   - Vá em **Produtos** e cadastre um jogo. Ele aparece na loja? ✅
   - Crie um pedido e mude o status até **Pagamento concluído**; o código
     aparece? ✅

---

## Passo 6 — Primeira coisa a fazer depois do deploy 🔐

Entre como administrador e **troque a senha**:

1. **Admin → Configurações**.
2. Role até **Acesso do administrador**.
3. Troque o **login** e a **senha** (informe a senha atual para confirmar).
4. Clique em **Salvar acesso**.

> A senha `games_shop#33` é pública (está nos manuais). **Troque sempre** antes
> de usar de verdade.

---

## Se algo der errado (problemas comuns)

**"Application failed to respond" / erro no build**
Veja os **Logs** do Render. As causas mais comuns:
- Faltou `APP_ENV=prd` nas variáveis (aí o site não é servido).
- Erro de versão do Node: ajuste `NODE_VERSION` para `26`.

**A página abre, mas dá erro ao entrar**
Confira se `JWT_SECRET` está definido e se o `APP_ENV=prd` está presente. Depois
de mudar variáveis, o Render reinicia sozinho.

**Erro `node:sqlite` / "Cannot find module 'node:sqlite'"**
O Node do Render está abaixo da versão 22. Coloque `NODE_VERSION` = `26` e
refaça o deploy.

**O primeiro acesso demora ~30s**
É o serviço "acordando" do modo de espera do plano grátis. Normal.

**Os dados sumiram depois de um novo deploy**
É o disco temporário do plano grátis. Veja a próxima seção para resolver.

---

## Deixar os dados permanentes (opcional)

Para que produtos e pedidos **não sumam**:

1. No Render, mude a instância de **Free** para **Starter** (pago, ~US$ 7/mês).
2. Em **seu serviço → Disks**, clique em **Add Disk**:
   - **Name:** `data`
   - **Mount Path:** `/var/data`
   - **Size:** `1 GB`
3. Em **Environment**, adicione:
   - `DB_PATH` = `/var/data/sitegames-prd.db`
4. Salve e refaça o deploy.

Pronto: agora o banco fica no disco permanente.

---

## Atualizar o site depois (novos deploys)

Sempre que você mudar o código:

```bash
git add -A
git commit -m "minha alteração"
git push
```

O Render detecta o novo código e **reimplanta sozinho** (por causa do
`autoDeploy: true`).

---

## Resumo (cola rápida)

```bash
# 1. Enviar o código
git add -A && git commit -m "deploy"
git remote add origin https://github.com/SEU-USUARIO/sitegames.git
git push -u origin main

# 2. No Render: New + → Blueprint → escolher o repo → Apply
# 3. Conferir variáveis: APP_ENV=prd, JWT_SECRET, NODE_VERSION=24
# 4. Esperar ficar "Live" e abrir a URL
# 5. Entrar como admin e TROCAR A SENHA
```

Pronto! Sua loja está no ar para testes. 🎮