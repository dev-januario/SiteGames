import { createApp } from '../src/app.js';
import { initDb } from '../src/db/index.js';
import { seedDb } from '../src/db/seed.js';

export function createTestApp() {
    const db = initDb(':memory:');
    seedDb(db);
    return { app: createApp(db), db };
}