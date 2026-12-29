import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// O compilador TypeScript não copia arquivos .sql para o /dist.
// Este script garante que o schema.sql exista junto do código compilado,
// pois o servidor precisa dele para criar as tabelas.
const __dirname = dirname(fileURLToPath(import.meta.url));
const backendRoot = resolve(__dirname, '..');

const from = resolve(backendRoot, 'src/db/schema.sql');
const to = resolve(backendRoot, 'dist/db/schema.sql');

mkdirSync(dirname(to), { recursive: true });
copyFileSync(from, to);
console.log(`schema.sql copiado para ${to}`);