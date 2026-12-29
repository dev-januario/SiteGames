# Game Store — a sua loja de games

Este é o projeto da sua loja de games em **mídia digital** (jogos que o cliente
recebe por código, sem caixa, sem frete). A loja é inspirada na Zion Games e
tem tudo o que você pediu: catálogo, carrinho, pagamento por Pix e cartão,
conta do cliente, histórico de pedidos e um painel de administração.

> Este documento explica o básico: **o que é o projeto**, **como ligar** e
> **onde estão as coisas**. Ele foi escrito para ser entendido por qualquer
> pessoa, mesmo sem experiência em programação.

---

## Índice

1. [O que a loja faz](#1-o-que-a-loja-faz)
2. [As duas "partes" do projeto](#2-as-duas-partes-do-projeto)
3. [Como ligar a loja no seu computador](#3-como-ligar-a-loja-no-seu-computador)
4. [Como acessar a área de administração](#4-como-acessar-a-área-de-administração)
5. [O caminho que um pedido percorre](#5-o-caminho-que-um-pedido-percorre)
6. [Onde ficam as configurações](#6-onde-ficam-as-configurações)
7. [Como rodar os testes](#7-como-rodar-os-testes)
8. [Pagamento de verdade (gateway)](#8-pagamento-de-verdade-gateway)
9. [Onde ler mais](#9-onde-ler-mais)

---

## 1. O que a loja faz

- **Vitrine:** mostra os jogos por categoria (PS4, PS5, Pré-vendas, PS Plus).
- **Página do produto:** foto, preço "de/por", desconto no Pix, parcelas e a
  escolha da licença (Primária ou Secundária).
- **Carrinho e checkout:** o cliente escolhe **Pix** ou **Cartão**.
- **Conta do cliente:** cadastro com nome, e-mail, telefone e senha — e uma
  página **"Minha conta"** onde o cliente edita esses dados e troca a senha.
- **Histórico de pedidos:** o cliente vê os pedidos (inclusive os que estão
  **aguardando pagamento**) e, quando o pagamento é concluído, **o código de
  ativação** do jogo.
- **Notificações:** o cliente é avisado (no sininho) a cada mudança no pedido,
  em tempo real.
- **Tema claro/escuro:** um botão no cabeçalho alterna as cores do site inteiro.
- **Painel de administração:** você cadastra produtos, define preços, coloca
  imagens, acompanha pedidos e personaliza a loja (nome, logo e cores).

---

## 2. As duas "partes" do projeto

A loja tem duas partes que trabalham juntas:

| Parte | O que é | Onde fica |
|---|---|---|
| **Frontend** | A "vitrine" — o que o cliente vê e clica no navegador. | Pasta principal (raiz) |
| **Backend** | O "motor" — guarda os dados e responde as perguntas da vitrine. | Pasta `/backend` |

Pense assim: o **frontend** é a fachada da loja; o **backend** é o estoque e o
caixa, nos fundos. Eles conversam pela internet (o frontend pergunta, o backend
responde).

**Tecnologias usadas:**

- Frontend: **React** + **Vite** + **TypeScript** + **Tailwind** (visual).
- Backend: **Node.js** + **Express** + **SQLite** (banco de dados) + **JWT**
  (login seguro).

> Você **não precisa** entender essas palavras para usar a loja. Elas estão aqui
> só para referência.

---

## 3. Como ligar a loja no seu computador

### Primeiro, o que você precisa ter instalado

1. **Node.js** (versão 22 ou mais nova). É o programa que roda o projeto.
   - Para conferir se já tem, abra o terminal e digite: `node -v`
   - Se aparecer algo como `v22.x.x` ou maior, está tudo certo.
2. **Git** (opcional, para versionar o código).

### Ligando tudo com UM comando (jeito fácil)

Abra o terminal **na pasta do projeto** e digite:

```bash
npm run setup   # só na PRIMEIRA vez: instala tudo e cria os dados de exemplo
npm run dev     # liga o backend E o frontend juntos
```

Você verá duas linhas coloridas no terminal:

```
[BACK]  Backend rodando em http://localhost:4000
[FRONT] ➜  Local:   http://localhost:5173/
```

Agora **abra o navegador** em: **http://localhost:5173**

Para **desligar**, volte ao terminal e aperte **Ctrl + C**.

### Ligando com dois comandos (jeito manual)

Se preferir controlar cada parte, use **dois terminais**:

**Terminal 1 (backend):**

```bash
cd backend
npm install
cp .env.example .env      # cria o arquivo de configurações
npm run seed              # cria o admin e os produtos de exemplo (banco de homologação)
npm run dev               # liga em http://localhost:4000
```

**Terminal 2 (frontend), na pasta principal:**

```bash
npm install
npm run dev               # liga em http://localhost:5173
```

### Lista de comandos úteis

| Comando | O que faz |
|---|---|
| `npm run dev` | Liga backend + frontend juntos. |
| `npm run dev:back` | Liga só o backend. |
| `npm run dev:front` | Liga só o frontend. |
| `npm run setup` | Instala tudo e cria os dados de exemplo (só na 1ª vez). |
| `npm test` | Roda os testes do frontend. |
| `npm run test:back` | Roda os testes do backend. |

### Bancos separados: homologação (hml) e produção (prd)

Cada ambiente tem o **seu próprio banco**, para não misturar dados:

| Ambiente | Arquivo do banco | Quando usar |
|---|---|---|
| **hml** (homologação) | `backend/data/sitegames-hml.db` | Testes e desenvolvimento (padrão). |
| **prd** (produção) | `backend/data/sitegames-prd.db` | Quando a loja estiver no ar de verdade. |

Você escolhe pela variável `APP_ENV` no `backend/.env` (`hml` ou `prd`). Ou pelos
scripts prontos:

```bash
cd backend
npm run seed          # popula o banco de HOMOLOGAÇÃO (hml)
npm run dev           # roda em hml
npm run seed:prd      # popula o banco de PRODUÇÃO (prd)
npm run dev:prd       # roda em prd
npm start             # produção (usa o banco prd)
```

### Deu erro "EADDRINUSE na porta 4000"?

Isso quer dizer que **já existe** um backend ligado. Desligue o antigo:

```bash
pkill -f "tsx watch src/index.ts"   # desliga o backend antigo
pkill -f vite                       # desliga o frontend antigo
```

Depois, rode `npm run dev` de novo.

---

## 4. Como acessar a área de administração

O **administrador** é você, o dono da loja. Só você pode cadastrar produtos,
mudar preços e liberar os códigos dos clientes.

**Passo a passo:**

1. Abra a loja: **http://localhost:5173**
2. Clique em **Entrar** (canto superior direito).
3. Digite as credenciais de administrador:
   - **E-mail/login:** `admin_games_shop`
   - **Senha:** `games_shop#33`
4. Clique em **Entrar**.
5. Pronto! Você cai direto na **página inicial do painel** (`/admin`), que mostra
   a mensagem *"Você está logado como administrador"* e os **cards** de gestão.

> Atalho: você também pode ir direto para **http://localhost:5173/admin**.

> ℹ️ **Enquanto estiver logado como administrador, o site fica em modo de
> gestão:** o cabeçalho mostra apenas a logo, o botão de **tema (sol/lua)** e o
> botão **Sair**. Se você tentar abrir uma página da loja, é levado de volta ao
> painel. Para **navegar e comprar como cliente**, use o botão **Sair** e entre
> com outro usuário.

> ⚠️ **Muito importante:** essas credenciais são de exemplo. **Troque a senha
> antes de colocar a loja no ar.**

Na página inicial do painel, os **cards** levam a:

| Menu | Para que serve |
|---|---|
| **Produtos** | Cadastrar, editar e excluir jogos (com imagens e preços). |
| **Categorias** | Criar e remover categorias (PS4, PS5, etc.). |
| **Pedidos** | Ver os pedidos e mudar o status (é aqui que você libera o código). |
| **Configurações** | Nome da loja, logo, cores, telefone e e-mail. **Inclui a seção "Acesso do administrador"**, onde você troca o seu login, nome e senha. |

📘 **Para o passo a passo completo do painel** (como inserir imagens, definir
preços, entregar códigos), leia o
**[Manual do Administrador](docs/manual-administrador.md)**.

---

## 5. O caminho que um pedido percorre

1. O cliente cria a conta e coloca jogos no carrinho.
2. Ele finaliza a compra e escolhe **Pix** ou **Cartão**.
3. O pedido nasce com o status **Aguardando pagamento**.
4. Você (admin) confere o pagamento e vai mudando o status:
   **Aguardando pagamento → Em análise → Pagamento confirmado → Pagamento
   concluído**.
5. A cada mudança, o cliente recebe uma **notificação** no sininho.
6. Quando o status chega em **Pagamento concluído**, o sistema **gera o código
   de ativação** e o cliente passa a vê-lo no pedido dele.

> ⚠️ **A regra mais importante da loja:** o cliente **só vê o código** quando o
> pedido está em **Pagamento concluído**. Antes disso, aparece um cadeado com a
> mensagem "Código disponível após a confirmação do pagamento".

---

## 6. Onde ficam as configurações

**Nome da loja, logo, cores (preto/laranja/azul), telefone, e-mail e o texto do
rodapé** ficam em **Admin → Configurações**. Você muda ali e a loja atualiza na
hora.

### Paleta de cores padrão

| Cor | Código |
|---|---|
| Preto (fundo) | `#0B0B0F` |
| Preto (superfície) | `#111318` |
| Laranja (principal) | `#FF6A00` |
| Azul (secundária) | `#1E90FF` |

---

## 7. Como rodar os testes

Testes são "checagens automáticas" que confirmam se tudo está funcionando.

```bash
npm run test:back    # checagens do backend (26 testes)
npm test             # checagens do frontend (9 testes)
npm run build        # gera a versão final do site para publicar
```

---

## 8. Pagamento de verdade (gateway)

Hoje a loja usa um pagamento **simulado** (de mentirinha), só para testar o
fluxo. Para **receber dinheiro de verdade**, você precisa ligar um **gateway de
pagamento** (a "maquininha" da internet).

Existem dois guias:

| Arquivo | Para quem |
|---|---|
| **[gateway.md](gateway.md)** | Explica o que é um gateway, compara as empresas, mostra o caminho do WordPress e ensina a ligar o gateway. **Comece por aqui.** |
| **[integration.md](integration.md)** | O guia **técnico**: qual arquivo mexer e o que escrever. |

---

## 9. Onde ler mais

| Arquivo | O que tem dentro |
|---|---|
| **[README.md](README.md)** | Você está aqui: visão geral e como ligar. |
| **[gateway.md](gateway.md)** | Como criar/escolher o gateway de pagamento. |
| **[integration.md](integration.md)** | Integração técnica do gateway. |
| **[docs/manual-administrador.md](docs/manual-administrador.md)** | Manual de uso do painel do admin. |
| **[docs/DEPLOY.md](docs/DEPLOY.md)** | Como publicar a loja na internet (Render, grátis). |
| **[docs/superpowers/specs/](docs/superpowers/specs/)** | O "projeto da casa": o que foi planejado. |
| **[docs/superpowers/plans/](docs/superpowers/plans/)** | O passo a passo de como foi construído. |

---

## Estrutura de pastas (para curiosos)

```
/                 → Frontend (a vitrine)
  src/
    components/   → pedaços reutilizáveis (cabeçalho, cards, ícones...)
    pages/        → as telas (Home, Produto, Carrinho, Conta, Admin...)
    contexts/     → "memórias" do site (login, carrinho, tema, notificações)
    lib/          → funções auxiliares (formatação de preço, chamadas de API)
/backend          → Backend (o motor)
  src/routes/     → os "endereços" que a vitrine pode chamar
  src/services/   → as regras (pedidos, pagamentos, notificações)
  src/db/         → banco de dados e dados de exemplo
docs/             → manuais e documentos
```

Pronto! Você já sabe o essencial. Para administrar a loja, siga o
[Manual do Administrador](docs/manual-administrador.md). 🎮