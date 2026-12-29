import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import type { DB } from '../db/index.js';
import { requireAdmin, signToken } from '../middleware/auth.js';
import { ORDER_STATUSES, serializeOrder } from '../services/orders.js';
import { updateOrderStatus } from '../services/adminOrders.js';
import { getSettings, updateSettings } from '../services/settings.js';

export function adminRoutes(db: DB) {
    const r = Router();
    r.use(requireAdmin);

    // Pedidos
    r.get('/orders', (req, res) => {
        const { status } = req.query as Record<string, string>;
        const rows = (status
            ? db.prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC').all(status)
            : db.prepare('SELECT * FROM orders ORDER BY id DESC').all()) as any[];
        res.json(rows.map((o) => serializeOrder(db, o, true)));
    });

    r.get('/orders/:id', (req, res) => {
        const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as any;
        if (!o) return res.status(404).json({ error: 'Não encontrado' });
        res.json(serializeOrder(db, o, true));
    });

    r.patch('/orders/:id/status', (req, res) => {
        const schema = z.object({ status: z.enum(ORDER_STATUSES) });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: 'Status inválido' });
        const updated = updateOrderStatus(db, Number(req.params.id), parsed.data.status);
        if (!updated) return res.status(404).json({ error: 'Pedido não encontrado' });
        res.json(updated);
    });

    // Produtos
    const productSchema = z.object({
        title: z.string().min(1),
        slug: z.string().min(1),
        description: z.string().optional(),
        categoryId: z.number().int(),
        priceFromCents: z.number().int(),
        priceToCents: z.number().int(),
        pixDiscountPercent: z.number().int().optional(),
        installments: z.number().int().optional(),
        primaryAvailable: z.boolean().optional(),
        secondaryAvailable: z.boolean().optional(),
        availability: z.string().optional(),
        featured: z.boolean().optional(),
        coverImage: z.string().optional(),
        gallery: z.array(z.string()).optional(),
        videoUrl: z.string().nullable().optional(),
    });

    r.post('/products', (req, res) => {
        const p = productSchema.safeParse(req.body);
        if (!p.success) return res.status(400).json({ error: 'Dados inválidos' });
        const d = p.data;
        const info = db.prepare(`INSERT INTO products
      (title, slug, description, category_id, price_from_cents, price_to_cents,
       pix_discount_percent, installments, primary_available, secondary_available,
       availability, featured, cover_image, gallery, video_url)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
            d.title, d.slug, d.description ?? '', d.categoryId, d.priceFromCents, d.priceToCents,
            d.pixDiscountPercent ?? 0, d.installments ?? 1, d.primaryAvailable ? 1 : 0,
            d.secondaryAvailable ? 1 : 0, d.availability ?? 'Imediata', d.featured ? 1 : 0,
            d.coverImage ?? '', JSON.stringify(d.gallery ?? []), d.videoUrl ?? null,
        );
        const row = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
        res.status(201).json(row);
    });

    r.put('/products/:id', (req, res) => {
        const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as any;
        if (!existing) return res.status(404).json({ error: 'Não encontrado' });
        const p = productSchema.partial().safeParse(req.body);
        if (!p.success) return res.status(400).json({ error: 'Dados inválidos' });
        const d: any = p.data;
        const map: Record<string, string> = {
            title: 'title', slug: 'slug', description: 'description', categoryId: 'category_id',
            priceFromCents: 'price_from_cents', priceToCents: 'price_to_cents',
            pixDiscountPercent: 'pix_discount_percent', installments: 'installments',
            availability: 'availability', coverImage: 'cover_image', videoUrl: 'video_url',
        };
        const sets: string[] = []; const vals: any[] = [];
        for (const [k, col] of Object.entries(map)) if (d[k] !== undefined) { sets.push(`${col} = ?`); vals.push(d[k]); }
        for (const [k, col] of Object.entries({ primaryAvailable: 'primary_available', secondaryAvailable: 'secondary_available', featured: 'featured' })) {
            if (d[k] !== undefined) { sets.push(`${col} = ?`); vals.push(d[k] ? 1 : 0); }
        }
        if (d.gallery !== undefined) { sets.push('gallery = ?'); vals.push(JSON.stringify(d.gallery)); }
        if (sets.length) db.prepare(`UPDATE products SET ${sets.join(', ')} WHERE id = ?`).run(...vals, req.params.id);
        res.json(db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id));
    });

    r.delete('/products/:id', (req, res) => {
        db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
        res.json({ ok: true });
    });

    // Categorias
    r.get('/categories', (_req, res) => res.json(db.prepare('SELECT * FROM categories ORDER BY sort_order').all()));
    r.post('/categories', (req, res) => {
        const s = z.object({ name: z.string().min(1), slug: z.string().min(1), sortOrder: z.number().int().optional() }).safeParse(req.body);
        if (!s.success) return res.status(400).json({ error: 'Dados inválidos' });
        const info = db.prepare('INSERT INTO categories (name, slug, sort_order) VALUES (?,?,?)')
            .run(s.data.name, s.data.slug, s.data.sortOrder ?? 0);
        res.status(201).json(db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid));
    });
    r.put('/categories/:id', (req, res) => {
        const s = z.object({ name: z.string().optional(), slug: z.string().optional(), sortOrder: z.number().int().optional() }).safeParse(req.body);
        if (!s.success) return res.status(400).json({ error: 'Dados inválidos' });
        const d: any = s.data; const sets: string[] = []; const vals: any[] = [];
        if (d.name !== undefined) { sets.push('name = ?'); vals.push(d.name); }
        if (d.slug !== undefined) { sets.push('slug = ?'); vals.push(d.slug); }
        if (d.sortOrder !== undefined) { sets.push('sort_order = ?'); vals.push(d.sortOrder); }
        if (sets.length) db.prepare(`UPDATE categories SET ${sets.join(', ')} WHERE id = ?`).run(...vals, req.params.id);
        res.json(db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id));
    });
    r.delete('/categories/:id', (req, res) => {
        db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
        res.json({ ok: true });
    });

    // Settings
    r.get('/settings', (_req, res) => res.json(getSettings(db)));
    r.put('/settings', (req, res) => {
        const s = z.record(z.string()).safeParse(req.body);
        if (!s.success) return res.status(400).json({ error: 'Dados inválidos' });
        res.json(updateSettings(db, s.data));
    });

    // Usuários
    r.get('/users', (_req, res) => {
        res.json(
            db.prepare('SELECT id, name, email, phone, role, created_at FROM users ORDER BY id').all(),
        );
    });

    // Perfil do administrador (editar dados de acesso)
    r.get('/profile', (req, res) => {
        const me = (req as any).user;
        const row: any = db
            .prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?')
            .get(me.id);
        res.json(row);
    });

    r.patch('/profile', (req, res) => {
        const schema = z.object({
            name: z.string().min(2).optional(),
            email: z.string().min(1).optional(),
            currentPassword: z.string().optional(),
            newPassword: z.string().min(6).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });
        const { name, email, currentPassword, newPassword } = parsed.data;

        const me = (req as any).user;
        const row: any = db.prepare('SELECT * FROM users WHERE id = ?').get(me.id);
        if (!row) return res.status(404).json({ error: 'Usuário não encontrado' });

        // Troca de login: precisa ser único
        if (email !== undefined && email !== row.email) {
            const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
            if (exists) return res.status(409).json({ error: 'Este login/e-mail já está em uso' });
        }

        // Troca de senha: exige a senha atual correta
        let newHash: string | undefined;
        if (newPassword) {
            if (!currentPassword || !bcrypt.compareSync(currentPassword, row.password_hash)) {
                return res.status(400).json({ error: 'Senha atual incorreta' });
            }
            newHash = bcrypt.hashSync(newPassword, 10);
        }

        const sets: string[] = [];
        const vals: any[] = [];
        if (name !== undefined) { sets.push('name = ?'); vals.push(name); }
        if (email !== undefined) { sets.push('email = ?'); vals.push(email); }
        if (newHash) { sets.push('password_hash = ?'); vals.push(newHash); }
        if (sets.length) {
            db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...vals, me.id);
        }

        const updated: any = db
            .prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?')
            .get(me.id);
        // Novo token, pois o "crachá" carrega nome/e-mail
        const token = signToken({
            id: updated.id,
            name: updated.name,
            email: updated.email,
            phone: updated.phone ?? '',
            role: updated.role,
        });
        res.json({ user: updated, token });
    });

    return r;
}