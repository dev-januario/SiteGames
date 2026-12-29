/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // Cores de tema via variáveis CSS (ver src/styles/index.css), para
                // que o tema claro/escuro funcione. Os valores são RGB "cru" para
                // permitir opacidade (ex.: bg-ink/95).
                ink: {
                    DEFAULT: 'rgb(var(--color-ink) / <alpha-value>)',
                    surface: 'rgb(var(--color-ink-surface) / <alpha-value>)',
                    border: 'rgb(var(--color-ink-border) / <alpha-value>)',
                },
                text: {
                    DEFAULT: 'rgb(var(--color-text) / <alpha-value>)',
                    muted: 'rgb(var(--color-text-muted) / <alpha-value>)',
                },
                // Personalizáveis pelo administrador (Configurações).
                brand: { DEFAULT: 'rgb(var(--color-orange) / <alpha-value>)' },
                accent: { DEFAULT: 'rgb(var(--color-blue) / <alpha-value>)' },
                // Texto/ícone sobre botões sólidos (laranja/azul/verde): sempre escuro.
                'on-solid': 'rgb(var(--color-on-solid) / <alpha-value>)',
                // Cor fixa de sucesso/positivo (verde).
                success: { DEFAULT: 'rgb(var(--color-green) / <alpha-value>)' },
            },
        },
    },
    plugins: [],
};