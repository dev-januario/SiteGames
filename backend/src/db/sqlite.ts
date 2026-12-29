import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
// Carregado via require para o bundler (Vite/Vitest) não tentar transformar
// o módulo nativo `node:sqlite`.
const sqlite = require('node:sqlite') as typeof import('node:sqlite');
const { DatabaseSync } = sqlite;
type DatabaseSyncInstance = InstanceType<typeof sqlite.DatabaseSync>;

/**
 * Wrapper fino sobre o `node:sqlite` nativo do Node (>= 22) que expõe a mesma
 * API que usávamos do better-sqlite3 (`prepare`, `exec`, `pragma`,
 * `transaction`). Evita dependência de build nativo.
 */
export type SqliteDb = {
    prepare: (sql: string) => ReturnType<DatabaseSyncInstance['prepare']>;
    exec: (sql: string) => void;
    pragma: (sql: string) => void;
    transaction: <T extends (...args: any[]) => any>(fn: T) => (...args: Parameters<T>) => ReturnType<T>;
    raw: DatabaseSyncInstance;
    close: () => void;
};

export function openDatabase(path: string): SqliteDb {
    const db = new DatabaseSync(path);

    const wrapper: SqliteDb = {
        prepare: (sql: string) => db.prepare(sql),
        exec: (sql: string) => { db.exec(sql); },
        pragma: (sql: string) => { db.exec(`PRAGMA ${sql}`); },
        transaction: (fn) => (...args) => {
            db.exec('BEGIN');
            try {
                const result = fn(...args);
                db.exec('COMMIT');
                return result;
            } catch (e) {
                db.exec('ROLLBACK');
                throw e;
            }
        },
        raw: db,
        close: () => db.close(),
    };

    return wrapper;
}