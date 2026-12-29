import { createContext, useContext, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export type StoreSettings = Record<string, string>;
const ThemeContext = createContext<StoreSettings>({});

/**
 * Disponibiliza as configurações da loja (nome, logo, rodapé, contatos) para
 * toda a aplicação. As cores personalizadas são aplicadas pelo ColorModeProvider
 * (contexts/ColorModeContext), que também cuida do tema claro/escuro.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
    const { data } = useQuery({
        queryKey: ['settings'],
        queryFn: () => api.get<StoreSettings>('/settings'),
    });

    return <ThemeContext.Provider value={data ?? {}}>{children}</ThemeContext.Provider>;
}

export const useSettings = () => useContext(ThemeContext);