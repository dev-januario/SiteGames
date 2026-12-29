import { describe, it, expect } from 'vitest';
import { initDb } from '../src/db/index.js';
import { seedDb } from '../src/db/seed.js';
import { getSettings } from '../src/services/settings.js';

describe('seedDb', () => {
    it('cria admin, categorias e produtos', () => {
        const db = initDb(':memory:');
        seedDb(db);
        const admin: any = db.prepare("SELECT * FROM users WHERE role='ADMIN'").get();
        expect(admin.email).toBe('admin_games_shop');
        const cats = db.prepare('SELECT COUNT(*) c FROM categories').get() as any;
        expect(cats.c).toBeGreaterThanOrEqual(4);
        const prods = db.prepare('SELECT COUNT(*) c FROM products').get() as any;
        expect(prods.c).toBeGreaterThanOrEqual(4);
    });

    it('define settings padrão', () => {
        const db = initDb(':memory:');
        seedDb(db);
        expect(getSettings(db).color_orange).toBe('#FF6A00');
    });
});