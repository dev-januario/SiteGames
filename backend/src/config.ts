import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Ambientes suportados: 'hml' (homologação) e 'prd' (produção). */
export type AppEnv = 'hml' | 'prd';

const appEnv: AppEnv = process.env.APP_ENV === 'prd' ? 'prd' : 'hml';

// Raiz do backend, independente de onde o comando é executado.
const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Resolve o caminho do banco. Caminhos relativos são sempre resolvidos a partir
 * da raiz do backend, para não criar bancos diferentes conforme a pasta de onde
 * o comando é rodado.
 */
function resolveDbPath(): string {
    const raw = process.env.DB_PATH?.trim();
    if (!raw) return path.join(backendRoot, `data/sitegames-${appEnv}.db`);
    if (raw === ':memory:') return raw;
    return path.isAbsolute(raw) ? raw : path.resolve(backendRoot, raw);
}

export const config = {
    env: appEnv,
    port: Number(process.env.PORT ?? 4000),
    jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
    // Cada ambiente tem seu próprio arquivo de banco, para não misturar os dados.
    dbPath: resolveDbPath(),
    paymentProvider: process.env.PAYMENT_PROVIDER ?? 'mock',
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
};