import { describe, it, expect } from 'vitest';
import { MockProvider } from '../src/services/payment/mock.js';

describe('MockProvider', () => {
    it('gera cobrança pix simulada', async () => {
        const p = new MockProvider();
        const r = await p.createPixCharge({ orderId: 1, amountCents: 8957 });
        expect(r.txid).toBeTruthy();
        expect(r.copiaECola).toContain('MOCK-PIX');
    });

    it('aprova cartão simulado', async () => {
        const p = new MockProvider();
        const r = await p.chargeCard({
            orderId: 1, amountCents: 8957,
            card: { number: '4111111111111111', holder: 'Ana', exp: '12/30', cvv: '123' },
        });
        expect(r.approved).toBe(true);
    });
});