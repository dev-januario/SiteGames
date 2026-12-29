import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { initDb } from '../src/db/index.js';

describe('GET /api/health', () => {
    it('responde ok', async () => {
        const res = await request(createApp(initDb(':memory:'))).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ ok: true });
    });
});