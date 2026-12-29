import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';

let app: any, token: string, productId: number;
beforeAll(async () => {
    ({ app } = createTestApp());
    const reg = await request(app).post('/api/auth/register')
        .send({ name: 'Caio', email: 'caio@x.com', phone: '11955554444', password: 'senha123' });
    token = reg.body.token;
    const prod = await request(app).get('/api/products/battlefield-6-playstation-5');
    productId = prod.body.id;
});

async function createOrder() {
    return request(app).post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({ items: [{ productId, licenseType: 'PRIMARY' }], paymentMethod: 'PIX' });
}

describe('pedidos', () => {
    it('cria pedido com status AWAITING_PAYMENT e notifica', async () => {
        const res = await createOrder();
        expect(res.status).toBe(201);
        expect(res.body.status).toBe('AWAITING_PAYMENT');
        const notif = await request(app).get('/api/notifications')
            .set('Authorization', `Bearer ${token}`);
        expect(notif.body.length).toBeGreaterThanOrEqual(1);
    });

    it('não expõe activation_code antes de PAYMENT_COMPLETED', async () => {
        const created = await createOrder();
        const detail = await request(app).get(`/api/orders/me/${created.body.id}`)
            .set('Authorization', `Bearer ${token}`);
        expect(detail.body.items[0].activationCode).toBeNull();
    });

    it('aplica o desconto do Pix no total do pedido', async () => {
        // EA Sports FC 26: preço 18990 com 5% de desconto no Pix → 18041.
        const prod = await request(app).get('/api/products/ea-sports-fc-26-playstation-5');
        const res = await request(app).post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({ items: [{ productId: prod.body.id, licenseType: 'PRIMARY' }], paymentMethod: 'PIX' });
        expect(res.status).toBe(201);
        expect(res.body.totalCents).toBe(18041);
    });

    it('não aplica o desconto do Pix quando o pagamento é no cartão', async () => {
        const prod = await request(app).get('/api/products/ea-sports-fc-26-playstation-5');
        const res = await request(app).post('/api/orders')
            .set('Authorization', `Bearer ${token}`)
            .send({ items: [{ productId: prod.body.id, licenseType: 'PRIMARY' }], paymentMethod: 'CARD' });
        expect(res.status).toBe(201);
        expect(res.body.totalCents).toBe(18990);
    });
});