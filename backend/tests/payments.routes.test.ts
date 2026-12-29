import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';

let app: any, token: string, orderId: number;
beforeAll(async () => {
    ({ app } = createTestApp());
    const reg = await request(app).post('/api/auth/register')
        .send({ name: 'Duda', email: 'duda@x.com', phone: '11944443333', password: 'senha123' });
    token = reg.body.token;
    const prod = await request(app).get('/api/products/battlefield-6-playstation-5');
    const order = await request(app).post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({ items: [{ productId: prod.body.id, licenseType: 'PRIMARY' }], paymentMethod: 'PIX' });
    orderId = order.body.id;
});

describe('pagamentos', () => {
    it('gera cobrança pix', async () => {
        const res = await request(app).post('/api/payments/pix')
            .set('Authorization', `Bearer ${token}`).send({ orderId });
        expect(res.status).toBe(200);
        expect(res.body.copiaECola).toContain('MOCK-PIX');
    });

    it('cobra cartão e move para PAYMENT_CONFIRMED', async () => {
        const res = await request(app).post('/api/payments/card')
            .set('Authorization', `Bearer ${token}`)
            .send({ orderId, card: { number: '4111111111111111', holder: 'Duda', exp: '12/30', cvv: '123' } });
        expect(res.body.approved).toBe(true);
        const detail = await request(app).get(`/api/orders/me/${orderId}`)
            .set('Authorization', `Bearer ${token}`);
        expect(detail.body.status).toBe('PAYMENT_CONFIRMED');
    });
});