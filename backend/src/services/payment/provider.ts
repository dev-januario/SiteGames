export type CardInput = { number: string; holder: string; exp: string; cvv: string };
export type PixChargeResult = { txid: string; copiaECola: string; qrImageUrl: string };
export type CardChargeResult = { approved: boolean; txid: string; message: string };

export interface PaymentProvider {
    readonly name: string;
    createPixCharge(input: { orderId: number; amountCents: number }): Promise<PixChargeResult>;
    chargeCard(input: { orderId: number; amountCents: number; card: CardInput }): Promise<CardChargeResult>;
    verifyWebhook(raw: unknown, signature?: string): boolean;
}