import { Router } from 'express';
import type { DB } from '../db/index.js';

export function toProductDTO(row: any) {
    return {
        id: row.id,
        title: row.title,
        slug: row.slug,
        description: row.description,
        categoryId: row.category_id,
        categorySlug: row.category_slug ?? null,
        categoryName: row.category_name ?? null,
        priceFromCents: row.price_from_cents,
        priceToCents: row.price_to_cents,
        pixDiscountPercent: row.pix_discount_percent,
        installments: row.installments,
        primaryAvailable: !!row.primary_available,
        secondaryAvailable: !!row.secondary_available,
        availability: row.availability,
        featured: !!row.featured,
        coverImage: row.cover_image,
        gallery: JSON.parse(row.gallery || '[]'),
        videoUrl: row.video_url,
    };
}

const BASE = `SELECT p.*, c.slug AS category_slug, c.name AS category_name
  FROM products p LEFT JOIN categories c ON c.id = p.category_id`;

export function productRoutes(db: DB) {
    const r = Router();

    r.get('/', (req, res) => {
        const { category, search, featured, sort } = req.query as Record<string, string>;
        const where: string[] = [];
        const params: any[] = [];
        if (category) { where.push('c.slug = ?'); params.push(category); }
        if (search) { where.push('p.title LIKE ?'); params.push(`%${search}%`); }
        if (featured === 'true') where.push('p.featured = 1');
        const orderBy =
            sort === 'price_asc' ? 'p.price_to_cents ASC' :
                sort === 'price_desc' ? 'p.price_to_cents DESC' :
                    'p.featured DESC, p.id ASC';
        const sql = `${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${orderBy}`;
        res.json(db.prepare(sql).all(...params).map(toProductDTO));
    });

    r.get('/:slug', (req, res) => {
        const row = db.prepare(`${BASE} WHERE p.slug = ?`).get(req.params.slug);
        if (!row) return res.status(404).json({ error: 'Produto não encontrado' });
        res.json(toProductDTO(row));
    });

    return r;
}