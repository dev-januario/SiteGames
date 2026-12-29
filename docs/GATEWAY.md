# Como criar o seu gateway de pagamento (guia completo)

Este guia ensina, do começo ao fim, **como fazer a sua loja receber dinheiro de
verdade** — no Pix e no cartão. Vou te explicar três caminhos possíveis e, no
final, te mostrar exatamente como ligar o caminho escolhido na sua loja.

> Leia este guia com calma. Ele foi escrito para ser entendido por qualquer
> pessoa, mesmo sem experiência em programação. Vá passo a passo, sem pular
> etapas.

---

## Antes de tudo: o que é um "gateway de pagamento"?

Imagine uma **maquininha de cartão**, daquelas que ficam no balcão de uma loja
física. Quando o cliente passa o cartão, a maquininha conversa com o banco e diz
"aprovado" ou "recusado".

Um **gateway de pagamento** é exatamente isso, mas **pela internet**. É um
serviço que:

1. Recebe os dados do pagamento (Pix ou cartão).
2. Conversa com o banco e com as bandeiras (Visa, Master, etc.).
3. Devolve a resposta: **pago**, **recusado** ou **em análise**.
4. Avisa a sua loja quando o dinheiro caiu (isso se chama **webhook** — explico
   mais abaixo).

**Você NÃO precisa construir isso do zero.** Existem empresas especializadas
que já fizeram esse trabalho (e são fiscalizadas e seguras). O seu papel é
**conectar** a sua loja a uma dessas empresas.

> ⚠️ **Regra de ouro nº 1:** nunca guarde o número do cartão do cliente no seu
> sistema. Isso é perigoso e proibido pelas regras de segurança (PCI-DSS). Quem
> guarda os dados do cartão é o gateway.

---

## Os três caminhos (escolha o seu)

| Caminho | Para quem é | Dificuldade | Tempo |
|---|---|---|---|
| **A) Usar um gateway pronto** | Quase todo mundo. **É o que eu recomendo.** | Fácil | 1 a 3 dias |
| **B) Montar a loja no WordPress** | Quem quer loja "pronta" com plugins | Média | 1 a 2 semanas |
| **C) Construir o gateway do zero** | Empresas grandes, com time próprio | Muito difícil | Meses |

**A sua loja já foi construída pensando no Caminho A.** Ou seja: quando você
escolher um gateway pronto, só vai precisar "encaixar" ele. É o que mostro na
[seção 5](#5-como-ligar-o-gateway-na-sua-loja-mão-na-massa).

---

## 1. Caminho A — Usar um gateway pronto (recomendado)

### 1.1. O que é

Você abre uma conta em uma empresa de pagamentos (chamada de **adquirente** ou
**subadquirente**), pega um par de "chaves secretas" e a sua loja passa a
conversar com ela pela internet.

### 1.2. Quais empresas existem (comparativo)

| Gateway | Pix | Cartão | Taxa aproximada (Pix / Cartão) | Recebe quando | Bom para |
|---|---|---|---|---|---|
| **Mercado Pago** | ✅ | ✅ | ~0,99% / ~4,99% | 14–30 dias | Começar rápido, lojas pequenas |
| **Pagar.me** | ✅ | ✅ | ~1,19% / ~4,99% | 2–30 dias | Lojas em crescimento |
| **Asaas** | ✅ | ✅ | ~0,99% / ~4,99% | 2–30 dias | Pix e boleto baratos |
| **Stripe** | ✅ | ✅ | ~1% / ~4,99% | 7–30 dias | Quem vende para fora do Brasil |
| **PagBank** | ✅ | ✅ | varia | 14–30 dias | Quem já usa PagBank |

> 💡 **Dica honesta:** comece pelo **Mercado Pago**. A documentação é simples, o
> Pix é barato e funciona bem. Depois, se a loja crescer, você pode trocar sem
> dor de cabeça (a sua loja foi feita para permitir isso).

### 1.3. Passo a passo para abrir a conta (exemplo com Mercado Pago)

1. Acesse o site do gateway (ex.: `mercadopago.com.br`).
2. Clique em **Criar conta** e cadastre o seu negócio (é preciso ter **CNPJ**;
   se ainda não tiver, dá para começar como pessoa física em alguns gateways,
   mas o CNPJ é o caminho certo para uma loja).
3. Confirme a sua identidade (eles pedem documentos e selfie).
4. Entre no **Painel de Desenvolvedores** (Developer / Developers).
5. Crie uma **aplicação**. Você vai receber duas chaves:
   - **Public Key** (pode aparecer no site; é pública).
   - **Access Token** (é **secreta**; fica só no servidor).
6. Guarde essas chaves. **Nunca** coloque a chave secreta em lugar público
   (como um repositório do GitHub) nem mande para ninguém.
7. Ative o **modo de teste (sandbox)** primeiro. Só depois de tudo funcionar,
   ative o modo real.

### 1.4. Como funciona o Pix (o mais fácil e barato)

1. O cliente escolhe **Pix** no checkout da sua loja.
2. A sua loja pede ao gateway para **criar uma cobrança Pix**.
3. O gateway devolve um **"copia e cola"** (um código que começa com números) e
   um **QR Code**.
4. O cliente abre o app do banco, paga, e pronto.
5. O gateway avisa a sua loja (via **webhook**) que o Pix foi pago.
6. A sua loja marca o pedido como **pagamento concluído** e libera o código de
   ativação do jogo.

### 1.5. Como funciona o cartão

1. O cliente digita os dados do cartão **direto no formulário do gateway**
   (para que os dados nunca passem pelo seu servidor).
2. O gateway conversa com o banco.
3. Responde: **aprovado**, **recusado** ou **em análise** (alguns pedem uma
   confirmação extra, o famoso "3D Secure").
4. Se aprovado, o gateway avisa a sua loja e o pedido é concluído.

> ⚠️ **Regra de ouro nº 2:** o formulário de cartão deve ser o **do gateway**
> (eles fornecem um componente pronto) ou usar **tokenização**. Nunca crie o seu
> próprio formulário de cartão "na mão".

### 1.6. O que é webhook (a parte que avisa a loja)

Um **webhook** é um "telefone" que o gateway usa para ligar para a sua loja e
avisar: "ei, o pagamento X foi aprovado!".

- Você informa ao gateway uma **URL** (endereço) da sua loja.
- Quando o pagamento acontece, o gateway faz uma chamada (POST) para essa URL.
- A sua loja lê essa mensagem e atualiza o pedido.

**A sua loja já tem esse endereço pronto.** É:

```
POST https://SEU_DOMINIO/api/payments/webhook/<nome-do-gateway>
```

Você só precisa colar essa URL no painel do gateway.

### 1.7. Segurança (leia com atenção)

- ✅ Guarde a chave secreta (Access Token) em um lugar seguro. Na sua loja, ela
  fica no arquivo `.env` (que **não** vai para o GitHub).
- ✅ Confirme que a mensagem do webhook veio **realmente** do gateway (eles
  assinam a mensagem; você confere a assinatura). Isso evita que alguém finja
  ser o gateway e libere produtos de graça.
- ✅ Trate o **mesmo** webhook repetido sem dar produto duas vezes
  (isso se chama **idempotência**).
- ✅ Use **HTTPS** (o cadeado no navegador).
- ✅ Nunca registre (log) o número do cartão.

---

## 2. Caminho B — Montar a loja no WordPress

### 2.1. Para que serve

O **WordPress** é um sistema que monta sites "prontos". Com o plugin
**WooCommerce**, ele vira uma loja. Existem plugins de pagamento que ligam o
WooCommerce a um gateway.

### 2.2. Passo a passo (resumo)

1. **Contrate uma hospedagem** (ex.: Hostinger, HostGator, KingHost) com
   WordPress. Você recebe um painel (cPanel ou similar).
2. **Instale o WordPress** (a maioria das hospedagens faz isso com 1 clique).
3. No painel do WordPress, vá em **Plugins → Adicionar novo** e instale:
   - **WooCommerce** (transforma o site em loja).
   - O plugin do gateway (ex.: "Mercado Pago for WooCommerce", "Pagar.me").
4. **Configure o WooCommerce:** nome da loja, moeda (Real), frete (aqui, "sem
   frete", pois o produto é digital).
5. **Configure o gateway:** cole as chaves (Access Token) que você pegou na
   seção 1.3 e ative o webhook.
6. **Crie os produtos** (no WooCommerce, em **Produtos → Adicionar novo**).
7. **Teste** no modo sandbox e depois ative o modo real.

### 2.3. WordPress serve para a SUA loja?

**Não.** E o motivo é importante: a sua loja **já foi construída do zero**, com
o visual que você pediu (preto/laranja/azul), notificações em tempo real e
entrega automática de código de ativação. Migrar para WordPress significaria
**jogar fora** tudo isso e recomeçar.

> **Conclusão firme:** use WordPress **apenas** se você decidir, no futuro,
> trocar toda a loja por uma solução pronta. Para a loja atual, o caminho é o
> **A** (gateway pronto) descrito acima.

### 2.4. E se eu quiser um "gateway feito em WordPress"?

Não existe "gateway em WordPress". O WordPress é só a **vitrine**; o
**gateway** (a maquininha) é sempre uma empresa externa. No máximo, o WordPress
tem um **plugin** que conversa com o gateway. Entenda bem essa diferença — ela
evita muita confusão.

---

## 3. Caminho C — Construir o gateway do zero

### 3.1. O que seria

Em vez de usar Mercado Pago/Stripe, você mesmo criaria o "meio de pagamento".
Isso exige:

- Contrato com um **banco** ou **adquirente** para processar cartões.
- **Certificação PCI-DSS** (uma auditoria de segurança caríssima) para poder
  tocar em dados de cartão.
- Conexão com a **rede do Banco Central** para o Pix (via um **PSP** — Provedor
  de Serviços de Pagamento — autorizado).
- Time de segurança, jurídico e financeiro.

### 3.2. Quanto custa e quanto demora

- **Custo:** alto (milhares a milhões de reais, dependendo do escopo).
- **Tempo:** **meses** (ou anos) até estar seguro e autorizado.
- **Risco:** enorme. Um erro pode causar perda de dinheiro e problemas legais.

> **Verdade dura:** para 99,9% das lojas, construir o gateway do zero é a
> decisão errada. As empresas de gateway já resolvem isso por você, com taxas
> pequenas. **Não reinvente a roda.**

---

## 4. Qual caminho eu escolho?

```
Você quer vender rápido, com segurança, gastando pouco?
        │
        ├── SIM ──► Caminho A (gateway pronto)   ✅ recomendado
        │
        └── NÃO ──► Você é uma empresa gigante com time próprio?
                        │
                        ├── SIM ──► Caminho C (do zero)   ⚠️ caro e lento
                        │
                        └── NÃO ──► Quer uma loja pronta "de prateleira"?
                                        └── SIM ──► Caminho B (WordPress)
```

Para a sua loja atual: **Caminho A**, sem dúvida.

---

## 5. Como ligar o gateway na sua loja (mão na massa)

A sua loja já tem um "encaixe" pronto. Você só precisa colocar a peça certa.
Pense num quebra-cabeça: a peça tem o formato definido (chamado de
**interface**), e você cria a peça que encaixa.

> 📄 Para o detalhe técnico, veja também o arquivo
> [`integration.md`](integration.md). Este aqui (gateway.md) é o guia geral;
> aquele é o guia técnico.

### Passo 1 — Crie o arquivo do seu gateway

Copie o arquivo de exemplo e renomeie:

```bash
cp backend/src/services/payment/mock.ts backend/src/services/payment/mercadopago.ts
```

Abra `backend/src/services/payment/mercadopago.ts` e escreva a sua versão. O
formato obrigatório (a "interface") é este:

```ts
export type CardInput = { number: string; holder: string; exp: string; cvv: string };
export type PixChargeResult = { txid: string; copiaECola: string; qrImageUrl: string };
export type CardChargeResult = { approved: boolean; txid: string; message: string };

export interface PaymentProvider {
  readonly name: string;
  createPixCharge(input: { orderId: number; amountCents: number }): Promise<PixChargeResult>;
  chargeCard(input: { orderId: number; amountCents: number; card: CardInput }): Promise<CardChargeResult>;
  verifyWebhook(raw: unknown, signature?: string): boolean;
}
```

Traduzindo cada método:

| Método | O que ele faz |
|---|---|
| `createPixCharge` | Pede ao gateway para criar uma cobrança Pix e devolve o "copia e cola" + QR Code. |
| `chargeCard` | Pede ao gateway para cobrar o cartão e devolve aprovado/recusado. |
| `verifyWebhook` | Confere se a mensagem que chegou é mesmo do gateway (assinatura). |

### Passo 2 — Registre o seu gateway

Abra `backend/src/services/payment/index.ts` e adicione o seu gateway na lista:

```ts
const registry: Record<string, () => PaymentProvider> = {
  mock: () => new MockProvider(),
  mercadopago: () => new MercadoPagoProvider(process.env.MERCADOPAGO_TOKEN!),
};
```

### Passo 3 — Configure as chaves no `.env`

No arquivo `backend/.env` (copie de `.env.example` se ainda não tiver):

```
PAYMENT_PROVIDER=mercadopago
MERCADOPAGO_TOKEN=cole-aqui-a-sua-chave-secreta
```

> ⚠️ O arquivo `.env` **nunca** deve ir para o GitHub. Ele já está protegido
> pelo `.gitignore` do projeto.

### Passo 4 — Avise o gateway qual é a sua URL de webhook

No painel do gateway, procure por **Webhooks / Notificações** e cole:

```
POST https://SEU_DOMINIO/api/payments/webhook/mercadopago
```

(Troque `SEU_DOMINIO` pelo endereço real da sua loja.)

### Passo 5 — Trate o pagamento aprovado

Quando o gateway avisar que o pagamento foi aprovado, a sua loja precisa
**liberar o produto**. Isso já está pronto — basta usar a função que existe:

```ts
import { updateOrderStatus } from './services/adminOrders.js';

// marca como confirmado e depois concluído
updateOrderStatus(db, orderId, 'PAYMENT_CONFIRMED');
updateOrderStatus(db, orderId, 'PAYMENT_COMPLETED');
```

Essa função, sozinha, já faz três coisas importantes:

1. Gera o **código de ativação** de cada item do pedido.
2. Cria a **notificação** para o cliente (que aparece em tempo real no sino).
3. Marca o pedido como **Pagamento concluído**, liberando o código para o
   cliente ver.

### Passo 6 — Teste antes de valer de verdade

1. Use o **modo de teste (sandbox)** do gateway.
2. Faça um pedido de teste na loja.
3. Pague com os dados de teste que o gateway fornece.
4. Confira se o pedido mudou para **Pagamento concluído** e se o código de
   ativação apareceu.
5. Só depois de tudo certo, mude para o **modo real**.

---

## 6. Perguntas frequentes

**Preciso de CNPJ?**
Para vender como loja, sim (é o caminho certo). Alguns gateways aceitam começar
como pessoa física, mas com limites menores.

**Qual a taxa "justa"?**
Pix costuma ficar entre 0,8% e 1,2%. Cartão de crédito, entre 3,5% e 5%.

**Quando o dinheiro cai na minha conta?**
Depende: alguns gateways liberam em 2 dias, outros em 14 ou 30. Pix normalmente
é mais rápido.

**E se o cliente pedir reembolso?**
Use o status **Reembolsado** (no painel admin) e faça a devolução pelo painel do
gateway.

**Posso usar dois gateways ao mesmo tempo?**
Sim. A loja foi feita para permitir isso — você registra mais de um e escolhe
qual está ativo pela variável `PAYMENT_PROVIDER`.

**É seguro?**
Sim, desde que você siga as regras deste guia: nunca guarde cartão, valide o
webhook e use HTTPS.

---

## 7. Resumo final (o que fazer amanhã)

1. Escolha um gateway (sugestão: **Mercado Pago**).
2. Abra a conta e pegue as chaves (Access Token).
3. Crie o arquivo `backend/src/services/payment/mercadopago.ts` seguindo o
   modelo.
4. Registre no `index.ts` e configure o `.env`.
5. Cole a URL do webhook no painel do gateway.
6. Teste no modo sandbox e depois ative o modo real.

Pronto! A sua loja vai estar recebendo dinheiro de verdade. 🎉