import bcrypt from 'bcryptjs';
import type { DB } from './index.js';
import { initDb } from './index.js';
import { updateSettings, DEFAULT_SETTINGS } from '../services/settings.js';

export function seedDb(db: DB) {
    const adminEmail = 'admin_games_shop';
    const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
    if (!adminExists) {
        db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
            .run('Administrador', adminEmail, bcrypt.hashSync('games_shop#33', 10), 'ADMIN');
    }

    const cats: [string, string, number][] = [
        ['PlayStation 4', 'playstation-4', 1],
        ['PlayStation 5', 'playstation-5', 2],
        ['Pré-vendas', 'pre-vendas', 3],
        ['PS Plus', 'ps-plus', 4],
    ];
    const insCat = db.prepare(
        'INSERT OR IGNORE INTO categories (name, slug, sort_order) VALUES (?, ?, ?)'
    );
    for (const c of cats) insCat.run(c[0], c[1], c[2]);

    const catId = (slug: string) =>
        (db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug) as any).id;

    const products = [
        {
            title: 'Battlefield 6 | PlayStation 5', slug: 'battlefield-6-playstation-5',
            category: 'playstation-5', from: 34990, to: 8957, pix: 0, inst: 17,
            primary: 1, secondary: 1, featured: 1,
            cover: 'https://placehold.co/600x600/111318/FF6A00?text=Battlefield+6',
            desc: 'Produto original, resgatado na loja oficial PS Store. Requer PS Plus para recursos online.',
        },
        {
            title: 'EA Sports FC 26 | PlayStation 5', slug: 'ea-sports-fc-26-playstation-5',
            category: 'playstation-5', from: 29990, to: 18990, pix: 5, inst: 12,
            primary: 1, secondary: 1, featured: 1,
            cover: 'https://placehold.co/600x600/111318/1E90FF?text=FC+26',
            desc: 'Futebol com elencos atualizados. Licença primária ou secundária.',
        },
        {
            title: 'God of War Ragnarök | PlayStation 4', slug: 'god-of-war-ragnarok-ps4',
            category: 'playstation-4', from: 24990, to: 14990, pix: 5, inst: 10,
            primary: 1, secondary: 0, featured: 0,
            cover: 'https://placehold.co/600x600/111318/FF6A00?text=God+of+War',
            desc: 'Aventura épica nórdica. Licença primária.',
        },
        {
            title: 'PS Plus Deluxe 12 Meses', slug: 'ps-plus-deluxe-12-meses',
            category: 'ps-plus', from: 49990, to: 39990, pix: 5, inst: 12,
            primary: 1, secondary: 0, featured: 0,
            cover: 'https://placehold.co/600x600/111318/1E90FF?text=PS+Plus',
            desc: 'Assinatura PS Plus Deluxe por 12 meses.',
        },
    ];
    const insProd = db.prepare(`INSERT OR IGNORE INTO products
    (title, slug, description, category_id, price_from_cents, price_to_cents,
     pix_discount_percent, installments, primary_available, secondary_available,
     availability, featured, cover_image, gallery, video_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Imediata', ?, ?, ?, NULL)`);
    for (const p of products) {
        insProd.run(
            p.title, p.slug, p.desc, catId(p.category), p.from, p.to, p.pix, p.inst,
            p.primary, p.secondary, p.featured, p.cover, JSON.stringify([p.cover]),
        );
    }

    updateSettings(db, DEFAULT_SETTINGS);
}

if (process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js')) {
    const db = initDb();
    seedDb(db);
    console.log('Seed concluído.');
}