import { Router } from 'express';
import type { DB } from '../db/index.js';

export function categoryRoutes(db: DB) {
    const r = Router();
    r.get('/', (_req, res) => {
        const rows = db.prepare('SELECT * FROM categories ORDER BY sort_order ASC').all();
        res.json(rows);
    });
    return r;
}