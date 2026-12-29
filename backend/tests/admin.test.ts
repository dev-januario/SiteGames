import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';

let app: any, adminToken: string, customerToken: string, orderId: number;
beforeAll(async () => {
    ({ app } = createTestApp());
    const admin = await request(app).post('/api/auth/login')
        .send({ email: 'admin_games_shop', password: 'games_shop#33' });
    adminToken = admin.body.token;
    const cust = await request(app).post('/api/auth/register')
        .send({ name: 'Eva', email: 'eva@x.com', phone: '11977776666', password: 'senha123' });
    customerToken = cust.body.token;
    const prod = await request(app).get('/api/products/battlefield-6-playstation-5');
    const order = await request(app).post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ items: [{ productId: prod.body.id, licenseType: 'PRIMARY' }], paymentMethod: 'PIX' });
    orderId = order.body.id;
});

describe('admin', () => {
    it('bloqueia cliente em rotas admin', async () => {
        const res = await request(app).get('/api/admin/orders')
            .set('Authorization', `Bearer ${customerToken}`);
        expect(res.status).toBe(403);
    });

    it('lista todos os pedidos', async () => {
        const res = await request(app).get('/api/admin/orders')
            .set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.length).toBeGreaterThanOrEqual(1);
    });

    it('ao concluir pagamento, libera o código para o cliente', async () => {
        const patch = await request(app).patch(`/api/admin/orders/${orderId}/status`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ status: 'PAYMENT_COMPLETED' });
        expect(patch.status).toBe(200);
        const detail = await request(app).get(`/api/orders/me/${orderId}`)
            .set('Authorization', `Bearer ${customerToken}`);
        expect(detail.body.status).toBe('PAYMENT_COMPLETED');
        expect(detail.body.items[0].activationCode).toBeTruthy();
    });

    it('atualiza settings', async () => {
        const res = await request(app).put('/api/admin/settings')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ store_name: 'Loja Top' });
        expect(res.body.store_name).toBe('Loja Top');
    });

    it('cria e atualiza produto', async () => {
        const cat = (await request(app).get('/api/categories')).body[0];
        const created = await request(app).post('/api/admin/products')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ title: 'Novo Jogo', slug: 'novo-jogo', categoryId: cat.id, priceFromCents: 10000, priceToCents: 8000, primaryAvailable: true });
        expect(created.status).toBe(201);
        const upd = await request(app).put(`/api/admin/products/${created.body.id}`)
            .set('Authorization', `Bearer ${adminToken}`).send({ priceToCents: 7000 });
        expect(upd.body.price_to_cents).toBe(7000);
    });
});