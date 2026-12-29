import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { DB } from './db/index.js';
import { db as defaultDb } from './db/index.js';
import { config } from './config.js';
import { authRoutes } from './routes/auth.js';
import { productRoutes } from './routes/products.js';
import { categoryRoutes } from './routes/categories.js';
import { publicSettingsRoutes } from './routes/settings.js';
import { notificationRoutes } from './routes/notifications.js';
import { orderRoutes } from './routes/orders.js';
import { paymentRoutes } from './routes/payments.js';
import { adminRoutes } from './routes/admin.js';
import { accountRoutes } from './routes/account.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(db: DB = defaultDb) {
    const app = express();
    app.use(cors({ origin: config.corsOrigin }));
    app.use(express.json());

    app.get('/api/health', (_req, res) => res.json({ ok: true }));

    app.use('/api/auth', authRoutes(db));
    app.use('/api/products', productRoutes(db));
    app.use('/api/categories', categoryRoutes(db));
    app.use('/api/settings', publicSettingsRoutes(db));
    app.use('/api/notifications', notificationRoutes(db));
    app.use('/api/orders', orderRoutes(db));
    app.use('/api/payments', paymentRoutes(db));
    app.use('/api/account', accountRoutes(db));
    app.use('/api/admin', adminRoutes(db));

    // Em produção (APP_ENV=prd), o MESMO servidor entrega o site compilado
    // (pasta /dist na raiz) E a API. Assim, front e back ficam "juntos", no
    // mesmo endereço, sem precisar do proxy do Vite.
    const distDir = path.resolve(__dirname, '../../dist');
    if (config.env === 'prd' && fs.existsSync(distDir)) {
        app.use(express.static(distDir));
        // Qualquer rota que não seja /api cai no index.html (SPA / React Router).
        app.get(/^\/(?!api).*/, (_req, res) => {
            res.sendFile(path.join(distDir, 'index.html'));
        });
    }

    return app;
}