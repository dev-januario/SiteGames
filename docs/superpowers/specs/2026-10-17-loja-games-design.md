# Projeto da Loja de Games (o "planta da casa")

**Data:** 2026-10-17
**Status:** Aprovado e construído

> Este documento é a **planta** da loja: explica **o que** a loja faz e **como**
> ela foi pensada antes de ser construída. Ele foi escrito para ser entendido
> por qualquer pessoa. Se você quer apenas **usar** a loja, leia o
> [`README.md`](../../../README.md) e o
> [`manual-administrador.md`](../../manual-administrador.md).

---

## 1. O que a loja faz (objetivo)

Construir uma loja de games em **mídia digital** (o cliente recebe um código,
sem produto físico), parecida com a referência
[Zion Games](https://www.ziongames.com.br), com:

- **Catálogo** por categorias (PS4, PS5, Pré-vendas, PS Plus), com busca e
  filtros.
- **Página do produto** com galeria de fotos, preço "de/por", desconto no Pix,
  parcelas e escolha da **licença Primária/Secundária**.
- **Carrinho** e **checkout** com **Pix** e **Cartão**.
- **Conta do cliente** (cadastro/login) e **histórico de pedidos**.
- **Código de ativação** entregue **só depois** que o pagamento é confirmado
  como concluído.
- **Notificações dentro do site** (em tempo real) e uma **linha do tempo** do
  pedido.
- **Painel de administração** para cuidar de produtos, categorias, pedidos e da
  identidade da loja (nome, logo, cores, contatos).
- **Sem gateway de pagamento agora** — mas com o "encaixe" pronto para ligar um
  depois (veja [`gateway.md`](../../../gateway.md)).
- **Sem depender de serviços externos** (nada de WhatsApp ou e-mail): tudo
  acontece dentro do sistema.

## 2. O que ficou de fora (e por quê)

Chama-se "YAGNI" ("você não vai precisar disso agora"). Ficou de fora para não
perder tempo com o que não é urgente:

- Gateway de pagamento de verdade (estrutura pronta, mas sem empresa ligada).
- Notificação no celular (Web Push).
- Envio por e-mail/SMS/WhatsApp.
- Cupons de desconto.
- Avaliações de produto.

## 3. As ferramentas usadas (stack)

- **Vitrine (frontend):** React 18 + Vite + TypeScript + React Router +
  Tailwind CSS + TanStack Query. Feita primeiro para celular, depois para
  computador.
- **Motor (backend):** Node.js + Express + TypeScript + **SQLite** (o banco de
  dados, usando o módulo nativo `node:sqlite` do Node — sem precisar compilar
  nada) + JWT (login) + bcrypt (senha protegida).
- **Testes:** Vitest + Supertest (motor) e Vitest + Testing Library (vitrine).
- **Onde cada parte mora:** a vitrine fica na **pasta principal**; o motor fica
  em **`/backend`** (pedido do dono da loja).

## 4. Como as partes se encaixam (arquitetura)

```
/                          → Vitrine (React + Vite)
  src/
    components/            → pedaços reutilizáveis (cabeçalho, cards...)
    pages/                 → as telas (Home, Produto, Carrinho, Admin...)
    contexts/              → "memórias" do site (login, carrinho, tema, avisos)
    lib/                   → funções auxiliares (formatar preço, falar com a API)
    styles/                → cores (preto/laranja/azul)
/backend                   → Motor (Node + Express + SQLite)
  src/
    routes/                → os "endereços" que a vitrine chama
    services/              → as regras (pedidos, pagamento, avisos)
      payment/             → o "encaixe" do gateway (interface + versão de teste)
    db/                    → banco de dados, tabelas e dados de exemplo
    middleware/            → segurança (login, permissão de admin)
    index.ts               → liga o servidor
```

- A vitrine conversa com o motor por "endereços" que começam com `/api/...`.
  Durante o desenvolvimento, o Vite repassa (`proxy`) esses pedidos para
  `http://localhost:4000`.
- **Login:** ao entrar, o cliente recebe um "crachá" (token JWT) que ele mostra
  a cada pedido. Existem dois tipos de pessoa: **CUSTOMER** (cliente) e
  **ADMIN** (administrador).
- **Avisos em tempo real:** o motor mantém uma "linha aberta" (SSE) em
  `GET /api/notifications/stream` para avisar o cliente na hora. Se a linha
  cair, o site tenta de novo a cada 30 segundos.

## 5. Onde ficam os dados (banco)

| Tabela | O que guarda |
|---|---|
| `users` | Pessoas: nome, e-mail, **telefone**, senha (protegida), papel (cliente/admin). |
| `categories` | As categorias (PS4, PS5...). |
| `products` | Os jogos: título, descrição, categoria, preços, desconto Pix, parcelas, licenças, imagem, galeria. |
| `orders` | Os pedidos: cliente, valor total, forma de pagamento, status. |
| `order_items` | Os itens de cada pedido (jogo, licença, preço e **código de ativação**). |
| `payment_attempts` | Cada tentativa de pagamento (para conferência). |
| `notifications` | Os avisos enviados a cada cliente. |
| `settings` | As configurações da loja (nome, logo, cores, contatos). |

**Detalhe importante:** os preços são guardados em **centavos** (número
inteiro). Exemplo: R$ 89,57 vira `8957`. Isso evita erros de arredondamento. A
formatação bonita ("R$ 89,57") acontece na vitrine.

### 5.0. Bancos por ambiente (homologação e produção)

Cada ambiente usa um **arquivo de banco diferente**, para não misturar dados de
teste com dados reais:

- **hml** (homologação) → `backend/data/sitegames-hml.db`
- **prd** (produção) → `backend/data/sitegames-prd.db`

Quem decide é a variável `APP_ENV` (`hml` ou `prd`), no `backend/.env`. Se
`DB_PATH` for definido, ele manda; senão, o arquivo segue o ambiente.

### 5.1. Os status do pedido (a ordem certa)

Do começo para o fim:

1. `AWAITING_PAYMENT` — **Aguardando pagamento** (como o pedido nasce)
2. `UNDER_REVIEW` — **Em análise**
3. `PAYMENT_CONFIRMED` — **Pagamento confirmado**
4. `PAYMENT_COMPLETED` — **Pagamento concluído** (o fim; aqui o código é liberado)

E dois "caminhos paralelos": `CANCELED` (**Cancelado**) e `REFUNDED`
(**Reembolsado**).

**A regra mais importante:** o código de ativação **só é mostrado ao cliente**
quando o status é **Pagamento concluído**. Em qualquer outro status, o sistema
devolve vazio (`null`) e a tela mostra um cadeado.

## 6. Os "endereços" da API (o que a vitrine pode pedir)

### Login e conta
- `POST /api/auth/register` → cria a conta e devolve o crachá.
- `POST /api/auth/login` → entra na conta.
- `GET /api/auth/me` → "quem sou eu?" (dados do usuário logado).

### Catálogo (aberto a todos)
- `GET /api/products` (aceita filtros: `category`, `search`, `sort`, `featured`)
- `GET /api/products/:slug` → um produto específico.
- `GET /api/categories` → lista de categorias.

### Pedidos (precisa estar logado)
- `POST /api/orders` → cria o pedido (nasce como "Aguardando pagamento").
- `GET /api/orders/me` → meus pedidos.
- `GET /api/orders/me/:id` → detalhe do meu pedido (com o código, se liberado).

### Pagamento (precisa estar logado)
- `POST /api/payments/pix` → gera a cobrança Pix.
- `POST /api/payments/card` → cobra o cartão.
- `POST /api/payments/webhook/:provider` → o "telefone" que o gateway usa para
  avisar a loja que o pagamento caiu.

### Avisos (precisa estar logado)
- `GET /api/notifications` · `GET /api/notifications/stream` (tempo real) ·
  `POST /api/notifications/:id/read` · `POST /api/notifications/read-all` ·
  `GET /api/notifications/unread-count`

### Administração (só o admin)
- Produtos: `GET/POST /api/admin/products`, `PUT/DELETE /api/admin/products/:id`
- Categorias: `GET/POST /api/admin/categories`, `PUT/DELETE /api/admin/categories/:id`
- Pedidos: `GET /api/admin/orders`, `GET /api/admin/orders/:id`,
  `PATCH /api/admin/orders/:id/status` (muda o status, avisa o cliente e, no
  fim, gera o código)
- Configurações: `GET/PUT /api/admin/settings`
- Usuários: `GET /api/admin/users`
- **Perfil do admin:** `GET/PATCH /api/admin/profile` (troca login/nome/senha;
  a troca de senha exige a senha atual)

## 7. O "encaixe" do pagamento (para ligar um gateway depois)

O pagamento fica **isolado** atrás de um molde (interface) chamado
`PaymentProvider`. Hoje existe uma versão de **teste** (`MockProvider`), que
simula tudo. Para usar um gateway de verdade, cria-se uma peça nova que encaixa
nesse mesmo molde — **sem mexer nas regras**.

O molde tem três partes:

```ts
export interface PaymentProvider {
  readonly name: string;
  createPixCharge(input: { orderId: number; amountCents: number }): Promise<PixChargeResult>;
  chargeCard(input: { orderId: number; amountCents: number; card: CardInput }): Promise<CardChargeResult>;
  verifyWebhook(raw: unknown, signature?: string): boolean;
}
```

Para o passo a passo completo, veja [`gateway.md`](../../../gateway.md) e
[`integration.md`](../../../integration.md).

## 8. O caminho de um pedido (da compra ao código)

1. O cliente faz o checkout → o pedido nasce como **Aguardando pagamento**.
2. Ele escolhe Pix (recebe o "copia e cola") ou Cartão.
3. O admin acompanha em **Admin → Pedidos** e vai mudando o status. A cada
   mudança:
   - o cliente recebe um **aviso** (no sino, em tempo real);
   - quando chega em **Pagamento concluído**, o **código de ativação** é gerado.
4. O cliente vê o aviso no sino e o código na **linha do tempo** do pedido, com
   botão **Copiar**.

## 9. As telas da vitrine

**Páginas:** Home · Categoria · Produto · Carrinho · Checkout · Login/Cadastro ·
Minha Conta · Detalhe do Pedido (linha do tempo + código) · Notificações ·
Admin (Painel, Produtos, Categorias, Pedidos, Configurações).

**Pedaços importantes:** Cabeçalho (logo, nome, categorias, carrinho, sino de
avisos), Rodapé, Card de produto, Etiqueta de preço, Seletor de licença, Linha
do tempo do pedido e os **ícones** (traçados, sem cor, que herdam a cor do
texto).

## 10. A cara da loja (cores)

- **Preto:** `#0B0B0F` (fundo), `#111318` (superfície), `#1C1F26` (bordas)
- **Laranja:** `#FF6A00` (principal — botões, preços, selos)
- **Azul:** `#1E90FF` (secundária — links, detalhes)
- **Texto:** `#F5F5F7` (claro) e `#9BA1AC` (apagado)

Feita primeiro para **celular** (menu que abre, uma coluna, botões fáceis de
tocar com o dedo), depois para computador. **Nome, logo e cores** são
configuráveis no painel.

## 11. Segurança

- Senhas protegidas com **bcrypt** (nunca ficam "legíveis" no banco).
- Login com **JWT** (um crachá que expira).
- Cada pedido é conferido por validação de entrada (**zod**).
- Rotas de admin protegidas (só quem é `ADMIN` entra).
- Aviso: **troque a senha do admin** antes de colocar a loja no ar.

## 12. Como sabemos que está funcionando (testes)

- **Motor (backend):** login, catálogo, criação de pedido, **a regra do código
  só aparecer em "Pagamento concluído"**, mudança de status + aviso, e as rotas
  de admin. São **26 testes**.
- **Vitrine (frontend):** a etiqueta de preço, a linha do tempo (bloqueada vs
  liberada), o contador de avisos e o carrinho. São **9 testes**.

## 13. O que foi entregue

- Vitrine (pasta principal) + motor (`/backend`), funcionando juntos.
- **Manuais:** [`README.md`](../../../README.md),
  [`docs/manual-administrador.md`](../../manual-administrador.md),
  [`gateway.md`](../../../gateway.md), [`integration.md`](../../../integration.md).
- O plano de construção: [`2026-10-17-loja-games.md`](../plans/2026-10-17-loja-games.md).
- Dados de exemplo (4 jogos e 4 categorias, incluindo o "Battlefield 6 | PS5").

## 14. Como sabemos que deu certo (critérios de sucesso)

1. A loja abre e funciona no celular e no computador, nas cores certas.
2. O cliente cria conta, monta o carrinho e compra por Pix ou Cartão.
3. O pedido aparece no histórico dele, com a linha do tempo.
4. **O código só aparece depois de "Pagamento concluído"**; antes, fica
   bloqueado.
5. O cliente recebe **avisos** a cada mudança de status.
6. O admin cuida de produtos, categorias e pedidos; as mudanças chegam ao
   cliente.
7. Nome, logo e cores são configuráveis no painel.
8. É possível ligar um gateway de verdade seguindo os manuais, sem reescrever as
   regras.