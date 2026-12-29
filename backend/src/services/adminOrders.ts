import type { DB } from '../db/index.js';
import { createNotification } from './notifications.js';
import { STATUS_LABELS, serializeOrder, type OrderStatus } from './orders.js';
import crypto from 'node:crypto';

const genCode = () =>
    crypto.randomBytes(8).toString('hex').toUpperCase().match(/.{1,4}/g)!.join('-');

export function updateOrderStatus(db: DB, orderId: number, status: OrderStatus) {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
    if (!order) return null;

    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, orderId);

    if (status === 'PAYMENT_COMPLETED') {
        const items = db.prepare(
            'SELECT * FROM order_items WHERE order_id = ? AND activation_code IS NULL'
        ).all(orderId) as any[];
        const upd = db.prepare('UPDATE order_items SET activation_code = ? WHERE id = ?');
        for (const it of items) upd.run(genCode(), it.id);
    }

    const messages: Partial<Record<OrderStatus, { title: string; message: string }>> = {
        AWAITING_PAYMENT: { title: 'Aguardando pagamento', message: 'Finalize o pagamento para liberar seu produto.' },
        UNDER_REVIEW: { title: 'Pagamento em análise', message: 'Estamos confirmando seu pagamento.' },
        PAYMENT_CONFIRMED: { title: 'Pagamento confirmado', message: 'Pagamento confirmado! Estamos liberando seu produto.' },
        PAYMENT_COMPLETED: { title: 'Pagamento concluído', message: 'Pagamento concluído — seu código de ativação já está disponível.' },
        CANCELED: { title: 'Pedido cancelado', message: 'Seu pedido foi cancelado.' },
        REFUNDED: { title: 'Pedido reembolsado', message: 'Seu pedido foi reembolsado.' },
    };
    const msg = messages[status];
    if (msg) createNotification(db, { userId: order.user_id, orderId, type: 'ORDER_STATUS', ...msg });

    return serializeOrder(db, { ...order, status }, status === 'PAYMENT_COMPLETED');
}

export { STATUS_LABELS };