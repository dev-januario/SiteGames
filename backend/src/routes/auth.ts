import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import type { DB } from '../db/index.js';
import { signToken, requireAuth, type AuthUser } from '../middleware/auth.js';

const registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(8, 'Informe um telefone válido'),
    password: z.string().min(6),
});
const loginSchema = z.object({ email: z.string().min(1), password: z.string().min(1) });

export function authRoutes(db: DB) {
    const r = Router();

    r.post('/register', (req, res) => {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });
        const { name, email, phone, password } = parsed.data;
        const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (exists) return res.status(409).json({ error: 'E-mail já cadastrado' });
        const hash = bcrypt.hashSync(password, 10);
        const info = db.prepare(
            'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)'
        ).run(name, email, phone, hash, 'CUSTOMER');
        const user: AuthUser = {
            id: Number(info.lastInsertRowid),
            name,
            email,
            phone,
            role: 'CUSTOMER',
        };
        res.status(201).json({ token: signToken(user), user });
    });

    r.post('/login', (req, res) => {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });
        const row: any = db.prepare('SELECT * FROM users WHERE email = ?').get(parsed.data.email);
        if (!row || !bcrypt.compareSync(parsed.data.password, row.password_hash)) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }
        const user: AuthUser = {
            id: row.id,
            name: row.name,
            email: row.email,
            phone: row.phone ?? '',
            role: row.role,
        };
        res.json({ token: signToken(user), user });
    });

    r.get('/me', requireAuth, (req, res) => {
        res.json((req as any).user);
    });

    return r;
}