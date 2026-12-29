import crypto from 'node:crypto';
import type { PaymentProvider, PixChargeResult, CardChargeResult, CardInput } from './provider.js';

export class MockProvider implements PaymentProvider {
    readonly name = 'mock';

    async createPixCharge({ orderId, amountCents }: { orderId: number; amountCents: number }): Promise<PixChargeResult> {
        const txid = `MOCK-${orderId}-${crypto.randomBytes(4).toString('hex')}`;
        const copiaECola = `MOCK-PIX|order=${orderId}|amount=${amountCents}|txid=${txid}`;
        return { txid, copiaECola, qrImageUrl: `https://placehold.co/240x240/111318/FF6A00?text=PIX+QR` };
    }

    async chargeCard({ orderId }: { orderId: number; amountCents: number; card: CardInput }): Promise<CardChargeResult> {
        const txid = `MOCK-CARD-${orderId}-${crypto.randomBytes(4).toString('hex')}`;
        return { approved: true, txid, message: 'Pagamento aprovado (simulado)' };
    }

    verifyWebhook(_raw: unknown, _signature?: string): boolean {
        return true;
    }
}