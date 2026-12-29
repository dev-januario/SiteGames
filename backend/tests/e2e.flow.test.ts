import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';

let app: any, adminToken: string, token: string, orderId: number;
beforeAll(async () => {
    ({ app } = createTestApp());
    adminToken = (await request(app).post('/api/auth/login')
        .send({ email: 'admin_games_shop', password: 'games_shop#33' })).body.token;
    token = (await request(app).post('/api/auth/register')
        .send({ name: 'Fabi', email: 'fabi@x.com', phone: '11966665555', password: 'senha123' })).body.token;
    const prod = (await request(app).get('/api/products/battlefield-6-playstation-5')).body;
    orderId = (await request(app).post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({ items: [{ productId: prod.id, licenseType: 'PRIMARY' }], paymentMethod: 'PIX' })).body.id;
});

describe('fluxo completo', () => {
    it('percorre status até liberar o código', async () => {
        for (const status of ['UNDER_REVIEW', 'PAYMENT_CONFIRMED', 'PAYMENT_COMPLETED']) {
            const r = await request(app).patch(`/api/admin/orders/${orderId}/status`)
                .set('Authorization', `Bearer ${adminToken}`).send({ status });
            expect(r.status).toBe(200);
        }
        const detail = await request(app).get(`/api/orders/me/${orderId}`)
            .set('Authorization', `Bearer ${token}`);
        expect(detail.body.status).toBe('PAYMENT_COMPLETED');
        expect(detail.body.items[0].activationCode).toMatch(/^[A-Z0-9]{4}-/);
        const notifs = await request(app).get('/api/notifications')
            .set('Authorization', `Bearer ${token}`);
        expect(notifs.body.length).toBeGreaterThanOrEqual(4);
    });
});