import { Router } from 'express';
import type { DB } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { notificationHub } from '../services/notifications.js';

export function notificationRoutes(db: DB) {
    const r = Router();

    // EventSource não envia headers customizados: aceitar token via query.
    r.use((req, _res, next) => {
        const qToken = req.query.token as string | undefined;
        if (qToken && !req.headers.authorization) {
            req.headers.authorization = `Bearer ${qToken}`;
        }
        next();
    });
    r.use(requireAuth);

    r.get('/', (req, res) => {
        const userId = (req as any).user.id;
        const rows = db.prepare(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC'
        ).all(userId);
        res.json(rows);
    });

    r.get('/unread-count', (req, res) => {
        const userId = (req as any).user.id;
        const row = db.prepare(
            'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read_at IS NULL'
        ).get(userId) as any;
        res.json({ count: row.count });
    });

    r.post('/:id/read', (req, res) => {
        const userId = (req as any).user.id;
        db.prepare(
            "UPDATE notifications SET read_at = datetime('now') WHERE id = ? AND user_id = ?"
        ).run(req.params.id, userId);
        res.json({ ok: true });
    });

    r.post('/read-all', (req, res) => {
        const userId = (req as any).user.id;
        db.prepare(
            "UPDATE notifications SET read_at = datetime('now') WHERE user_id = ? AND read_at IS NULL"
        ).run(userId);
        res.json({ ok: true });
    });

    r.get('/stream', (req, res) => {
        const userId = (req as any).user.id;
        res.set({
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
        });
        res.flushHeaders?.();
        res.write('event: connected\ndata: {}\n\n');

        const listener = (row: any) => {
            if (row.user_id === userId) {
                res.write(`event: notification\ndata: ${JSON.stringify(row)}\n\n`);
            }
        };
        notificationHub.on('notification', listener);
        const keepAlive = setInterval(() => res.write(': ping\n\n'), 25000);
        req.on('close', () => {
            clearInterval(keepAlive);
            notificationHub.off('notification', listener);
        });
    });

    return r;
}