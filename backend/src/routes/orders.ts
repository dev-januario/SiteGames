import { Router } from 'express';
import { z } from 'zod';
import type { DB } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { createOrder, getUserOrders, getOrderDetail } from '../services/orders.js';

const createSchema = z.object({
    items: z.array(z.object({
        productId: z.number().int().positive(),
        licenseType: z.enum(['PRIMARY', 'SECONDARY']),
    })).min(1),
    paymentMethod: z.enum(['PIX', 'CARD']),
});

export function orderRoutes(db: DB) {
    const r = Router();
    r.use(requireAuth);

    r.post('/', (req, res) => {
        const parsed = createSchema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });
        try {
            const order = createOrder(db, (req as any).user.id, parsed.data);
            res.status(201).json(order);
        } catch (e: any) {
            res.status(400).json({ error: e.message });
        }
    });

    r.get('/me', (req, res) => {
        res.json(getUserOrders(db, (req as any).user.id));
    });

    r.get('/me/:id', (req, res) => {
        const order = getOrderDetail(db, (req as any).user.id, Number(req.params.id), false);
        if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });
        res.json(order);
    });

    return r;
}