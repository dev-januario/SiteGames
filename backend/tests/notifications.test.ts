import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';
import { createNotification } from '../src/services/notifications.js';

let app: any, db: any, token: string, userId: number;
beforeAll(async () => {
    ({ app, db } = createTestApp());
    const reg = await request(app).post('/api/auth/register')
        .send({ name: 'Bia', email: 'bia@x.com', phone: '11933332222', password: 'senha123' });
    token = reg.body.token;
    userId = reg.body.user.id;
});

describe('notificações', () => {
    it('cria e lista notificação do usuário', async () => {
        createNotification(db, { userId, type: 'ORDER', title: 'Pedido', message: 'Criado' });
        const res = await request(app).get('/api/notifications')
            .set('Authorization', `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(res.body.length).toBe(1);
    });

    it('marca como lida e conta não lidas', async () => {
        const list = await request(app).get('/api/notifications')
            .set('Authorization', `Bearer ${token}`);
        const id = list.body[0].id;
        await request(app).post(`/api/notifications/${id}/read`)
            .set('Authorization', `Bearer ${token}`);
        const count = await request(app).get('/api/notifications/unread-count')
            .set('Authorization', `Bearer ${token}`);
        expect(count.body.count).toBe(0);
    });
});