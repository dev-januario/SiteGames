import type { DB } from '../db/index.js';
import { createNotification } from './notifications.js';

export const ORDER_STATUSES = [
    'AWAITING_PAYMENT',
    'UNDER_REVIEW',
    'PAYMENT_CONFIRMED',
    'PAYMENT_COMPLETED',
    'CANCELED',
    'REFUNDED',
] as const;

export type OrderStatus = typeof ORDER_STATUSES[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
    AWAITING_PAYMENT: 'Aguardando pagamento',
    UNDER_REVIEW: 'Em análise',
    PAYMENT_CONFIRMED: 'Pagamento confirmado',
    PAYMENT_COMPLETED: 'Pagamento concluído',
    CANCELED: 'Cancelado',
    REFUNDED: 'Reembolsado',
};

export type CreateOrderInput = {
    items: { productId: number; licenseType: 'PRIMARY' | 'SECONDARY' }[];
    paymentMethod: 'PIX' | 'CARD';
};

export function serializeOrder(db: DB, order: any, includeCode: boolean) {
    const items = db.prepare(
        `SELECT oi.*, p.title, p.slug, p.cover_image
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`
    ).all(order.id) as any[];
    return {
        id: order.id,
        totalCents: order.total_cents,
        paymentMethod: order.payment_method,
        status: order.status,
        statusLabel: STATUS_LABELS[order.status as OrderStatus] ?? order.status,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
        items: items.map((it) => ({
            id: it.id,
            productId: it.product_id,
            title: it.title,
            slug: it.slug,
            coverImage: it.cover_image,
            licenseType: it.license_type,
            unitPriceCents: it.unit_price_cents,
            activationCode: includeCode ? it.activation_code : null,
        })),
    };
}

export function createOrder(db: DB, userId: number, input: CreateOrderInput) {
    const isPix = input.paymentMethod === 'PIX';
    const products = input.items.map((i) => {
        const p = db.prepare('SELECT * FROM products WHERE id = ?').get(i.productId) as any;
        if (!p) throw new Error('Produto inválido');
        // No Pix, aplica o desconto do produto (arredondado em centavos).
        const unitPrice = isPix
            ? Math.round(p.price_to_cents * (1 - (p.pix_discount_percent ?? 0) / 100))
            : p.price_to_cents;
        return { product: p, licenseType: i.licenseType, unitPrice };
    });
    const total = products.reduce((sum, p) => sum + p.unitPrice, 0);

    const tx = db.transaction(() => {
        const info = db.prepare(
            'INSERT INTO orders (user_id, total_cents, payment_method, status) VALUES (?, ?, ?, ?)'
        ).run(userId, total, input.paymentMethod, 'AWAITING_PAYMENT');
        const orderId = Number(info.lastInsertRowid);
        const insItem = db.prepare(
            'INSERT INTO order_items (order_id, product_id, license_type, unit_price_cents) VALUES (?, ?, ?, ?)'
        );
        for (const p of products) insItem.run(orderId, p.product.id, p.licenseType, p.unitPrice);
        return orderId;
    });
    const orderId = tx();

    createNotification(db, {
        userId, orderId, type: 'ORDER_STATUS',
        title: 'Pedido recebido',
        message: 'Recebemos seu pedido! Finalize o pagamento para liberar o produto.',
    });
    return getOrderDetail(db, userId, orderId, false);
}

export function getUserOrders(db: DB, userId: number) {
    const rows = db.prepare(
        'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC'
    ).all(userId) as any[];
    return rows.map((o) => serializeOrder(db, o, o.status === 'PAYMENT_COMPLETED'));
}

export function getOrderDetail(db: DB, userId: number, orderId: number, isAdmin: boolean) {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
    if (!order) return null;
    if (!isAdmin && order.user_id !== userId) return null;
    return serializeOrder(db, order, order.status === 'PAYMENT_COMPLETED');
}