import { EventEmitter } from 'node:events';
import type { DB } from '../db/index.js';

export const notificationHub = new EventEmitter();

export type NotificationInput = {
    userId: number; orderId?: number; type: string; title: string; message: string;
};

export function createNotification(db: DB, input: NotificationInput) {
    const info = db.prepare(
        `INSERT INTO notifications (user_id, order_id, type, title, message)
     VALUES (?, ?, ?, ?, ?)`
    ).run(input.userId, input.orderId ?? null, input.type, input.title, input.message);
    const row = db.prepare('SELECT * FROM notifications WHERE id = ?').get(info.lastInsertRowid);
    notificationHub.emit('notification', row);
    return row;
}