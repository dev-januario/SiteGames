import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './helpers.js';

let app: any;
beforeAll(() => { app = createTestApp().app; });

describe('catálogo', () => {
    it('lista produtos e filtra por categoria', async () => {
        const all = await request(app).get('/api/products');
        expect(all.status).toBe(200);
        expect(all.body.length).toBeGreaterThanOrEqual(4);

        const ps5 = await request(app).get('/api/products?category=playstation-5');
        expect(ps5.body.every((p: any) => p.categorySlug === 'playstation-5')).toBe(true);
    });

    it('busca por termo', async () => {
        const res = await request(app).get('/api/products?search=battlefield');
        expect(res.body.length).toBe(1);
        expect(res.body[0].slug).toBe('battlefield-6-playstation-5');
    });

    it('retorna produto por slug com galeria', async () => {
        const res = await request(app).get('/api/products/battlefield-6-playstation-5');
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.gallery)).toBe(true);
        expect(res.body.priceToCents).toBe(8957);
    });

    it('lista categorias', async () => {
        const res = await request(app).get('/api/categories');
        expect(res.body.map((c: any) => c.slug)).toContain('playstation-5');
    });
});