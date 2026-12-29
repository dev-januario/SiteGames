import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export type ColorMode = 'light' | 'dark';

type ColorModeState = {
    mode: ColorMode;
    toggle: () => void;
};

const ColorModeContext = createContext<ColorModeState | null>(null);
const KEY = 'sitegames_color_mode';

function readInitialMode(): ColorMode {
    try {
        return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark';
    } catch {
        return 'dark';
    }
}

/** Converte "#FF6A00" em "255 106 0" (formato das variáveis CSS). */
function hexToRgbChannels(hex: string): string | null {
    const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/**
 * Tema claro/escuro de todo o sistema (começa no escuro e lembra a escolha).
 *
 * Também aplica as cores personalizadas pelo administrador (Configurações).
 * No tema claro, aplica apenas laranja e azul: o "preto" da loja vira o fundo
 * escuro do tema escuro e não deve tingir o fundo claro.
 */
export function ColorModeProvider({ children }: { children: ReactNode }) {
    const [mode, setMode] = useState<ColorMode>(readInitialMode);
    const { data } = useQuery({
        queryKey: ['settings'],
        queryFn: () => api.get<Record<string, string>>('/settings'),
    });
    const settings = data ?? {};

    useEffect(() => {
        document.documentElement.classList.toggle('dark', mode === 'dark');
        try {
            localStorage.setItem(KEY, mode);
        } catch {
            /* localStorage indisponível */
        }
    }, [mode]);

    useEffect(() => {
        const root = document.documentElement;
        const orange = settings.color_orange && hexToRgbChannels(settings.color_orange);
        const blue = settings.color_blue && hexToRgbChannels(settings.color_blue);
        if (orange) root.style.setProperty('--color-orange', orange);
        if (blue) root.style.setProperty('--color-blue', blue);
        if (mode === 'dark' && settings.color_black) {
            const black = hexToRgbChannels(settings.color_black);
            if (black) root.style.setProperty('--color-ink', black);
        } else {
            root.style.removeProperty('--color-ink');
        }
    }, [settings, mode]);

    const toggle = () => setMode((m) => (m === 'dark' ? 'light' : 'dark'));

    return <ColorModeContext.Provider value={{ mode, toggle }}>{children}</ColorModeContext.Provider>;
}

export function useColorMode() {
    const ctx = useContext(ColorModeContext);
    if (!ctx) throw new Error('useColorMode deve ser usado dentro de ColorModeProvider');
    return ctx;
}