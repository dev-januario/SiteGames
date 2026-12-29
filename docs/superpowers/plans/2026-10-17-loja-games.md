# Como a loja foi construída (o passo a passo)

**Data:** 2026-10-17
**Status:** Concluído ✅

> Este documento conta **como a loja foi montada**, tarefa por tarefa, na ordem
> em que foi feita. Ele foi escrito para ser entendido por qualquer pessoa.
>
> Pense assim: a **[planta da casa](../specs/2026-10-17-loja-games-design.md)**
> diz *o que* a casa tem; este documento diz *em que ordem os tijolos foram
> colocados*.

---

## A ideia geral

A loja tem duas partes (a **vitrine** e o **motor**) e foi construída em **16
etapas**. Em cada etapa, primeiro escrevíamos um **teste** que falhava, depois
construíamos até o teste passar. Isso se chama **TDD** ("desenvolvimento guiado
por testes") e é como se garante que cada peça funciona antes de seguir adiante.

**Regras que valeram do começo ao fim:**

- Vitrine na pasta principal; motor em `/backend`.
- Preços guardados em **centavos** (números inteiros).
- **O código de ativação só aparece em "Pagamento concluído".**
- Status na ordem: Aguardando pagamento → Em análise → Pagamento confirmado →
  Pagamento concluído (+ Cancelado, Reembolsado).
- Nada de depender de WhatsApp/e-mail/SMS.
- Cores: preto, laranja e azul.

---

## Parte 1 — O motor (backend)

### Etapa 1 — Levantar o motor
Criamos o projeto do motor (`package.json`, configurações) e um primeiro
"endereço" de teste: `GET /api/health`, que responde `{ ok: true }`. É como
ligar um motor novo e conferir se ele faz "vrum".

### Etapa 2 — O banco de dados
Criamos as tabelas onde tudo será guardado (pessoas, jogos, pedidos, avisos,
etc.). Usamos o **SQLite** — um banco que é um simples arquivo, perfeito para
começar.

> 🔧 **Detalhe técnico importante:** o plano inicial previa a biblioteca
> `better-sqlite3`, mas ela **não compilava** no Node da máquina. Trocamos pelo
> módulo **`node:sqlite`**, que já vem no Node. Resultado: menos instalação e
> nenhum erro de compilação.

### Etapa 3 — Login e contas
Fizemos o cadastro e o login. As senhas são embaralhadas (bcrypt) e o cliente
recebe um "crachá" (token JWT) para provar quem é.

### Etapa 4 — Dados de exemplo
Criamos o **administrador** (`admin_games_shop`), as categorias (PS4, PS5,
Pré-vendas, PS Plus), quatro jogos de exemplo e as configurações da loja.

### Etapa 5 — O catálogo
Os "endereços" para listar e buscar jogos e categorias, com filtros e ordenação.

### Etapa 6 — Os avisos (notificações)
Criamos o sistema de avisos: cada cliente tem uma lista, e existe uma "linha
aberta" (SSE) para avisar na hora, em tempo real.

### Etapa 7 — O "encaixe" do pagamento
Criamos o molde (`PaymentProvider`) e uma versão de **teste** (`MockProvider`)
que simula pagamentos. É o encaixe onde um gateway de verdade entrará depois.

### Etapa 8 — Os pedidos
A parte mais importante: criar o pedido, listar, ver o detalhe e **aplicar a
regra de ouro** — o código de ativação só é devolvido quando o status é
**Pagamento concluído**.

### Etapa 9 — Cobrança Pix e Cartão
Os "endereços" que geram a cobrança Pix e cobram o cartão (usando a versão de
teste), além do endereço que o gateway usará para avisar a loja (**webhook**).

### Etapa 10 — O painel do administrador
Tudo o que o admin faz: cadastrar/editar/apagar produtos e categorias, ver
pedidos, **mudar o status** (o que avisa o cliente e gera o código) e mudar as
configurações da loja.

---

## Parte 2 — A vitrine (frontend)

### Etapa 11 — Levantar a vitrine
Criamos o projeto React + Vite + Tailwind, com as cores da loja e as funções que
formatam preços ("R$ 89,57", "12x de R$ 5,27").

### Etapa 12 — As "memórias" do site
Criamos os contextos que guardam o estado enquanto o cliente navega: quem está
logado (Auth), o que está no carrinho (Cart) e o tema da loja (cores/nome).

### Etapa 13 — Os pedaços reutilizáveis
Cabeçalho, rodapé, card de produto, etiqueta de preço, seletor de licença, o
sino de avisos e os **ícones** (traçados, sem cor).

### Etapa 14 — As telas da loja
Home, Categoria, Produto, Carrinho, Checkout e Login.

### Etapa 15 — Conta, pedidos e admin
A área do cliente (Minha Conta, detalhe do pedido com **linha do tempo** e o
código), a página de avisos e o painel do administrador.

### Etapa 16 — Manuais e conferência final
Escrevemos os manuais e fizemos a conferência: rodar todos os testes, gerar a
versão de publicação e testar o fluxo inteiro (fazer um pedido, mudar o status
até o fim e ver o código aparecer).

---

## Melhorias feitas depois (após a primeira entrega)

Depois que a loja já funcionava, fizemos ajustes pedidos pelo dono:

1. **Ícones de verdade:** trocamos os "emojis" por **ícones traçados** (sem cor,
   combinando com o texto).
2. **Logo no cabeçalho:** a logo passou a aparecer ao lado do nome da loja.
3. **Telefone no cadastro:** o cliente informa o telefone ao criar a conta (sem
   validação de WhatsApp/SMS).
4. **Cadastro completo de produtos:** o admin agora define preços **em reais**,
   coloca **imagem de capa** e **galeria**, edita e exclui produtos.
5. **Manuais:** criamos o manual do administrador e os guias de pagamento
   (`gateway.md` e `integration.md`).
6. **Um comando só:** `npm run dev` liga a vitrine e o motor juntos.

---

## Como conferir se está tudo certo

```bash
npm run test:back    # 26 testes do motor
npm test             # 9 testes da vitrine
npm run build        # gera a versão para publicar
```

Todos passam. ✅

---

## Estrutura final (mapa dos arquivos)

**Motor (`/backend`):**
`src/index.ts` (liga o servidor) · `src/config.ts` (configurações) ·
`src/db/` (banco, tabelas, dados de exemplo) · `src/middleware/auth.ts`
(segurança) · `src/routes/` (os endereços: auth, products, categories, orders,
payments, notifications, admin, settings) · `src/services/` (as regras: orders,
adminOrders, notifications, payment, settings) · `tests/` (os testes).

**Vitrine (pasta principal):**
`src/main.tsx` e `src/App.tsx` (ligam e definem as telas) · `src/lib/` (falar
com a API e formatar preços) · `src/contexts/` (login, carrinho, tema, avisos) ·
`src/components/` (cabeçalho, rodapé, cards, ícones...) · `src/pages/` (as
telas, incluindo `admin/`) · `tests/` (os testes).

---

## Conclusão

As 16 etapas + as melhorias cobriram tudo o que foi planejado na
[planta da casa](../specs/2026-10-17-loja-games-design.md): catálogo, carrinho,
checkout, conta, histórico com código, avisos em tempo real, painel de admin e
o encaixe pronto para o gateway de pagamento.

Próximo passo natural: **ligar um gateway de verdade** — siga o
[`gateway.md`](../../../gateway.md).