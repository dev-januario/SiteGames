import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';

export type AuthUser = {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: 'CUSTOMER' | 'ADMIN';
};

export function signToken(user: AuthUser) {
    return jwt.sign(user, config.jwtSecret, { expiresIn: '7d' });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Não autenticado' });
    try {
        (req as any).user = jwt.verify(token, config.jwtSecret) as AuthUser;
        next();
    } catch {
        return res.status(401).json({ error: 'Token inválido' });
    }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
    requireAuth(req, res, () => {
        if ((req as any).user?.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Acesso restrito ao admin' });
        }
        next();
    });
}