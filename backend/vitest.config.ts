import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [
        {
            name: 'externalize-node-sqlite',
            enforce: 'pre',
            resolveId(id) {
                if (id === 'node:sqlite' || id === 'sqlite') {
                    return { id: 'node:sqlite', external: true };
                }
            },
        },
    ],
    test: {
        environment: 'node',
        include: ['tests/**/*.test.ts'],
        fileParallelism: false,
        server: {
            deps: {
                external: [/node:sqlite/],
            },
        },
    },
    ssr: {
        external: ['node:sqlite'],
    },
});