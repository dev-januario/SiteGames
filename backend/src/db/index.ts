import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';
import { openDatabase, type SqliteDb } from './sqlite.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function initDb(dbPath: string = config.dbPath): SqliteDb {
    if (dbPath !== ':memory:') {
        fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    const db = openDatabase(dbPath);
    if (dbPath !== ':memory:') db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    db.exec(schema);
    runMigrations(db);
    return db;
}

/**
 * Migrações leves para bancos já existentes (o schema usa CREATE TABLE IF NOT
 * EXISTS, então colunas novas não são adicionadas automaticamente).
 */
function runMigrations(db: SqliteDb) {
    const columns = (db.prepare('PRAGMA table_info(users)').all() as { name: string }[]).map(
        (c) => c.name,
    );
    if (!columns.includes('phone')) {
        db.exec("ALTER TABLE users ADD COLUMN phone TEXT NOT NULL DEFAULT ''");
    }
}

export type DB = SqliteDb;
export const db = initDb();