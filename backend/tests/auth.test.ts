import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';

let app: any;
beforeAll(() => { app = createTestApp().app; });

describe('auth', () => {
    it('registra e loga um usuário', async () => {
        const reg = await request(app).post('/api/auth/register')
            .send({ name: 'Ana', email: 'ana@x.com', password: 'senha123', phone: '11988887777' });
        expect(reg.status).toBe(201);
        expect(reg.body.token).toBeTruthy();
        expect(reg.body.user.role).toBe('CUSTOMER');
        expect(reg.body.user.phone).toBe('11988887777');

        const login = await request(app).post('/api/auth/login')
            .send({ email: 'ana@x.com', password: 'senha123' });
        expect(login.status).toBe(200);
        expect(login.body.token).toBeTruthy();
        expect(login.body.user.phone).toBe('11988887777');
    });

    it('exige telefone no cadastro', async () => {
        const res = await request(app).post('/api/auth/register')
            .send({ name: 'Sem Tel', email: 'semtel@x.com', password: 'senha123' });
        expect(res.status).toBe(400);
    });

    it('rejeita login com senha errada', async () => {
        const res = await request(app).post('/api/auth/login')
            .send({ email: 'ana@x.com', password: 'errada' });
        expect(res.status).toBe(401);
    });

    it('retorna o usuário autenticado em /me', async () => {
        const login = await request(app).post('/api/auth/login')
            .send({ email: 'ana@x.com', password: 'senha123' });
        const me = await request(app).get('/api/auth/me')
            .set('Authorization', `Bearer ${login.body.token}`);
        expect(me.status).toBe(200);
        expect(me.body.email).toBe('ana@x.com');
    });
});