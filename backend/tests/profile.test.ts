import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';

let app: any, adminToken: string;
beforeAll(async () => {
    ({ app } = createTestApp());
    const admin = await request(app).post('/api/auth/login')
        .send({ email: 'admin_games_shop', password: 'games_shop#33' });
    adminToken = admin.body.token;
});

describe('perfil do administrador', () => {
    it('atualiza o nome', async () => {
        const res = await request(app).patch('/api/admin/profile')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Dono da Loja' });
        expect(res.status).toBe(200);
        expect(res.body.user.name).toBe('Dono da Loja');
        // O PATCH devolve um token novo (o crachá carrega o nome)
        adminToken = res.body.token;
        const me = await request(app).get('/api/auth/me')
            .set('Authorization', `Bearer ${adminToken}`);
        expect(me.body.name).toBe('Dono da Loja');
    });

    it('troca o login (email) e permite entrar com o novo', async () => {
        const res = await request(app).patch('/api/admin/profile')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ email: 'novo_admin' });
        expect(res.status).toBe(200);

        const login = await request(app).post('/api/auth/login')
            .send({ email: 'novo_admin', password: 'games_shop#33' });
        expect(login.status).toBe(200);
        expect(login.body.user.role).toBe('ADMIN');
    });

    it('troca a senha exigindo a senha atual', async () => {
        const errado = await request(app).patch('/api/admin/profile')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ currentPassword: 'errada', newPassword: 'novaSenha123' });
        expect(errado.status).toBe(400);

        const ok = await request(app).patch('/api/admin/profile')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ currentPassword: 'games_shop#33', newPassword: 'novaSenha123' });
        expect(ok.status).toBe(200);

        const login = await request(app).post('/api/auth/login')
            .send({ email: 'novo_admin', password: 'novaSenha123' });
        expect(login.status).toBe(200);
    });

    it('rejeita login já usado por outro usuário', async () => {
        await request(app).post('/api/auth/register')
            .send({ name: 'Cliente', email: 'cli@x.com', phone: '11999998888', password: 'senha123' });
        const res = await request(app).patch('/api/admin/profile')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ email: 'cli@x.com' });
        expect(res.status).toBe(409);
    });
});