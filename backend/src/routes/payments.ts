import { Router } from 'express';
import { z } from 'zod';
import type { DB } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { getPaymentProvider } from '../services/payment/index.js';
import { createNotification } from '../services/notifications.js';

export function paymentRoutes(db: DB) {
    const r = Router();
    const provider = getPaymentProvider();

    const recordAttempt = (orderId: number, method: string, amount: number, status: string, txid: string, payload: unknown) =>
        db.prepare(
            `INSERT INTO payment_attempts (order_id, provider, method, amount_cents, status, txid, payload)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).run(orderId, provider.name, method, amount, status, txid, JSON.stringify(payload));

    const getOrder = (orderId: number, userId: number) =>
        db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, userId) as any;

    r.post('/pix', requireAuth, async (req, res) => {
        const schema = z.object({ orderId: z.number().int() });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });
        const order = getOrder(parsed.data.orderId, (req as any).user.id);
        if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });
        const charge = await provider.createPixCharge({ orderId: order.id, amountCents: order.total_cents });
        recordAttempt(order.id, 'PIX', order.total_cents, 'PENDING', charge.txid, charge);
        res.json(charge);
    });

    r.post('/card', requireAuth, async (req, res) => {
        const schema = z.object({
            orderId: z.number().int(),
            card: z.object({
                number: z.string().min(12), holder: z.string().min(2),
                exp: z.string().min(4), cvv: z.string().min(3),
            }),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });
        const order = getOrder(parsed.data.orderId, (req as any).user.id);
        if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });
        const result = await provider.chargeCard({
            orderId: order.id, amountCents: order.total_cents, card: parsed.data.card,
        });
        recordAttempt(order.id, 'CARD', order.total_cents, result.approved ? 'APPROVED' : 'DECLINED', result.txid, result);
        if (result.approved && order.status === 'AWAITING_PAYMENT') {
            db.prepare("UPDATE orders SET status = 'PAYMENT_CONFIRMED', updated_at = datetime('now') WHERE id = ?").run(order.id);
            createNotification(db, {
                userId: order.user_id, orderId: order.id, type: 'ORDER_STATUS',
                title: 'Pagamento confirmado',
                message: 'Pagamento confirmado! Estamos liberando seu produto.',
            });
        }
        res.json(result);
    });

    r.post('/webhook/:provider', (req, res) => {
        const ok = provider.verifyWebhook(req.body, req.headers['x-signature'] as string | undefined);
        if (!ok) return res.status(400).json({ error: 'Assinatura inválida' });
        res.json({ received: true });
    });

    return r;
}