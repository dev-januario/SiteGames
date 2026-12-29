import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, tokenStore } from '@/lib/api';

export type User = {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: 'CUSTOMER' | 'ADMIN';
};
type AuthState = {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, phone: string, password: string) => Promise<void>;
    /** Atualiza o usuário logado (usado ao editar os dados do admin). */
    setSession: (user: User, token: string) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!tokenStore.get()) {
            setLoading(false);
            return;
        }
        api
            .get<User>('/auth/me')
            .then(setUser)
            .catch(() => tokenStore.clear())
            .finally(() => setLoading(false));
    }, []);

    async function login(email: string, password: string) {
        const r = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
        tokenStore.set(r.token);
        setUser(r.user);
    }

    async function register(name: string, email: string, phone: string, password: string) {
        const r = await api.post<{ token: string; user: User }>('/auth/register', {
            name,
            email,
            phone,
            password,
        });
        tokenStore.set(r.token);
        setUser(r.user);
    }

    function logout() {
        tokenStore.clear();
        setUser(null);
    }

    function setSession(nextUser: User, token: string) {
        tokenStore.set(token);
        setUser(nextUser);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, setSession, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
    return ctx;
}