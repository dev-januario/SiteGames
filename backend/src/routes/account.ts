import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import type { DB } from '../db/index.js';
import { requireAuth, signToken } from '../middleware/auth.js';

/**
 * Perfil do próprio usuário logado (qualquer papel): permite ver e editar
 * nome, e-mail, telefone e senha. O login continua sendo o e-mail.
 */
export function accountRoutes(db: DB) {
    const r = Router();
    r.use(requireAuth);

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
            phone: z.string().optional(),
            currentPassword: z.string().optional(),
            newPassword: z.string().min(6).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) return res.status(400).json({ error: 'Dados inválidos' });
        const { name, email, phone, currentPassword, newPassword } = parsed.data;

        const me = (req as any).user;
        const row: any = db.prepare('SELECT * FROM users WHERE id = ?').get(me.id);
        if (!row) return res.status(404).json({ error: 'Usuário não encontrado' });

        // Troca de login (e-mail): precisa ser único.
        if (email !== undefined && email !== row.email) {
            const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
            if (exists) return res.status(409).json({ error: 'Este e-mail já está em uso' });
        }

        // Troca de senha: exige a senha atual correta.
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
        if (phone !== undefined) { sets.push('phone = ?'); vals.push(phone); }
        if (newHash) { sets.push('password_hash = ?'); vals.push(newHash); }
        if (sets.length) {
            db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...vals, me.id);
        }

        const updated: any = db
            .prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?')
            .get(me.id);
        // Novo token, pois o "crachá" carrega nome/e-mail/telefone.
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