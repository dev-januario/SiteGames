import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';

let app: any, token: string;

beforeAll(async () => {
    ({ app } = createTestApp());
    const reg = await request(app).post('/api/auth/register')
        .send({ name: 'Cliente', email: 'cliente@x.com', phone: '11999998888', password: 'senha123' });
    token = reg.body.token;
});

describe('perfil do cliente', () => {
    it('devolve os dados do usuário logado', async () => {
        const res = await request(app).get('/api/account/profile')
            .set('Authorization', `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(res.body.email).toBe('cliente@x.com');
        expect(res.body.role).toBe('CUSTOMER');
    });

    it('atualiza nome e telefone', async () => {
        const res = await request(app).patch('/api/account/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({ name: 'Ana Silva', phone: '21988887777' });
        expect(res.status).toBe(200);
        expect(res.body.user.name).toBe('Ana Silva');
        expect(res.body.user.phone).toBe('21988887777');
        token = res.body.token;

        const me = await request(app).get('/api/auth/me')
            .set('Authorization', `Bearer ${token}`);
        expect(me.body.name).toBe('Ana Silva');
        expect(me.body.phone).toBe('21988887777');
    });

    it('troca a senha exigindo a senha atual', async () => {
        const errado = await request(app).patch('/api/account/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({ currentPassword: 'errada', newPassword: 'novaSenha123' });
        expect(errado.status).toBe(400);

        const ok = await request(app).patch('/api/account/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({ currentPassword: 'senha123', newPassword: 'novaSenha123' });
        expect(ok.status).toBe(200);

        const login = await request(app).post('/api/auth/login')
            .send({ email: 'cliente@x.com', password: 'novaSenha123' });
        expect(login.status).toBe(200);
    });

    it('rejeita e-mail já usado por outro usuário', async () => {
        await request(app).post('/api/auth/register')
            .send({ name: 'Outro', email: 'outro@x.com', phone: '11999990000', password: 'senha123' });
        const res = await request(app).patch('/api/account/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({ email: 'outro@x.com' });
        expect(res.status).toBe(409);
    });

    it('exige autenticação', async () => {
        const res = await request(app).patch('/api/account/profile').send({ name: 'X' });
        expect(res.status).toBe(401);
    });
});