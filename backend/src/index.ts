import { createApp } from './app.js';
import { config } from './config.js';

const app = createApp();
const server = app.listen(config.port, () => {
    console.log(`Backend rodando em http://localhost:${config.port}`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
        console.error(
            `\nPorta ${config.port} já está em uso.\n` +
            `Provavelmente já existe um backend rodando.\n` +
            `Encerre o processo antigo com:\n` +
            `  pkill -f "tsx watch src/index.ts"\n` +
            `ou defina outra porta: PORT=4001 npm run dev\n`,
        );
        process.exit(1);
    }
    throw err;
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => {
        server.close(() => process.exit(0));
    });
}