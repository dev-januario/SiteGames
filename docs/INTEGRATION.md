# Integração técnica do gateway de pagamento

Este é o guia **técnico** para ligar um gateway de pagamento de verdade na sua
loja. Ele mostra exatamente **qual arquivo mexer** e **o que escrever**.

> 📄 Se você ainda não sabe o que é um gateway, ou quer entender os caminhos
> possíveis (gateway pronto, WordPress, do zero), leia primeiro o
> [`gateway.md`](gateway.md). Este arquivo aqui assume que você já escolheu o
> gateway.

---

## 1. A ideia em uma frase

A sua loja tem um "encaixe" (uma **interface**). Você cria uma peça que encaixa
nesse molde. **Nenhuma regra de negócio muda** — o status do pedido, o código de
ativação e as notificações já estão prontos e funcionam sozinhos.

---

## 2. O molde (a interface) que você precisa seguir

**Arquivo:** `backend/src/services/payment/provider.ts`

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

**O que cada peça significa:**

| Nome | Tradução simples |
|---|---|
| `name` | O apelido do gateway (ex.: `"mercadopago"`). |
| `createPixCharge` | Cria a cobrança Pix e devolve o "copia e cola" + QR Code. |
| `chargeCard` | Cobra o cartão e devolve aprovado/recusado. |
| `verifyWebhook` | Confere se a mensagem que chegou é mesmo do gateway. |
| `txid` | O "número de protocolo" daquela cobrança (o recibo do gateway). |
| `amountCents` | O valor **em centavos** (R$ 89,57 vira `8957`). |

> 💡 **Por que centavos?** Porque computadores erram contas com números
> quebrados (ex.: `0.1 + 0.2`). Usando centavos inteiros, nunca dá diferença de
> um centavo.

---

## 3. Passo a passo

### Passo 1 — Crie o arquivo do seu gateway

Copie o exemplo que já funciona e renomeie:

```bash
cp backend/src/services/payment/mock.ts backend/src/services/payment/mercadopago.ts
```

### Passo 2 — Escreva a sua versão

Abra `backend/src/services/payment/mercadopago.ts` e preencha os três métodos
com as chamadas reais do gateway (usando a biblioteca `fetch` ou o SDK oficial).

### Passo 3 — Registre o gateway na lista

**Arquivo:** `backend/src/services/payment/index.ts`

```ts
const registry: Record<string, () => PaymentProvider> = {
  mock: () => new MockProvider(),
  mercadopago: () => new MercadoPagoProvider(process.env.MERCADOPAGO_TOKEN!),
};
```

### Passo 4 — Configure o `.env`

**Arquivo:** `backend/.env`

```
PAYMENT_PROVIDER=mercadopago
MERCADOPAGO_TOKEN=cole-aqui-a-chave-secreta
```

> ⚠️ O `.env` **não** vai para o GitHub (já está no `.gitignore`).

### Passo 5 — Configure o webhook no painel do gateway

Cole esta URL no painel do gateway (em "Webhooks" / "Notificações"):

```
POST https://SEU_DOMINIO/api/payments/webhook/mercadopago
```

### Passo 6 — Trate o pagamento aprovado

Quando o gateway confirmar o pagamento, libere o produto usando a função que já
existe:

```ts
import { updateOrderStatus } from './services/adminOrders.js';

updateOrderStatus(db, orderId, 'PAYMENT_CONFIRMED');
updateOrderStatus(db, orderId, 'PAYMENT_COMPLETED');
```

Essa função já faz **três coisas** sozinha:

1. Gera o `activation_code` de cada item do pedido.
2. Cria a notificação in-app para o cliente (em tempo real, via SSE).
3. Marca o pedido como **Pagamento concluído**, liberando o código para o
   cliente ver.

---

## 4. Fluxo dos status do pedido (referência)

```
Aguardando pagamento  →  Em análise  →  Pagamento confirmado  →  Pagamento concluído
                                                                        │
                                                                        └─► libera o código

(ramos: Cancelado, Reembolsado)
```

**Regra de ouro:** o código de ativação **só aparece para o cliente** quando o
status é **Pagamento concluído**. Isso é garantido em
`backend/src/services/orders.ts` — não precisa mexer.

---

## 5. Checklist de segurança (marque um por um)

- [ ] Nunca registrar (log) dados de cartão (número/CVV).
- [ ] Validar a assinatura do webhook **antes** de qualquer efeito.
- [ ] Idempotência: se chegar o **mesmo** webhook duas vezes, não liberar o
      produto duas vezes (compare o `txid`).
- [ ] Usar **HTTPS** (cadeado no navegador).
- [ ] Ter um `JWT_SECRET` forte e secreto.
- [ ] Trocar a senha do admin padrão antes de colocar no ar.

---

## 6. Variáveis de ambiente que importam

| Variável | Para que serve |
|---|---|
| `PAYMENT_PROVIDER` | Qual gateway está ativo (hoje: `mock`). |
| `JWT_SECRET` | Segredo que assina o login dos usuários. |
| `CORS_ORIGIN` | Endereço do site que pode falar com a API. |
| `DB_PATH` | Onde fica o arquivo do banco (SQLite). |
| `PORT` | A porta em que o backend roda. |

---

## 7. Dúvida rápida

**Preciso mudar as telas do site?**
Não. O front já conversa com `/api/payments/pix` e `/api/payments/card`. Quando
você troca o gateway, essas rotas continuam iguais.

**Preciso mexer no banco?**
Não. A tabela `payment_attempts` já guarda cada tentativa de pagamento.

**Deu erro e não sei por quê.**
Volte ao [`gateway.md`](gateway.md), seção 5, e confira se você seguiu os 6
passos. A causa mais comum é esquecer de colar a URL do webhook no painel do
gateway.