import { describe, it, expect } from 'vitest';
import { initDb } from '../src/db/index.js';

describe('initDb', () => {
    it('cria as tabelas esperadas em memória', () => {
        const db = initDb(':memory:');
        const tables = db
            .prepare("SELECT name FROM sqlite_master WHERE type='table'")
            .all()
            .map((r: any) => r.name);
        expect(tables).toEqual(
            expect.arrayContaining([
                'users', 'categories', 'products', 'orders',
                'order_items', 'payment_attempts', 'notifications', 'settings',
            ])
        );
    });
});