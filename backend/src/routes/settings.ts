import { Router } from 'express';
import type { DB } from '../db/index.js';
import { getSettings } from '../services/settings.js';

export function publicSettingsRoutes(db: DB) {
    const r = Router();
    r.get('/', (_req, res) => res.json(getSettings(db)));
    return r;
}