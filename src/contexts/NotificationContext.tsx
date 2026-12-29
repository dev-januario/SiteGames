import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, tokenStore } from '@/lib/api';
import { useAuth } from './AuthContext';

export type Notification = {
    id: number;
    type: string;
    title: string;
    message: string;
    read_at: string | null;
    order_id: number | null;
    created_at: string;
};
type NotifState = {
    items: Notification[];
    unread: number;
    refresh: () => Promise<void>;
    markRead: (id: number) => Promise<void>;
    markAllRead: () => Promise<void>;
};

const NotificationContext = createContext<NotifState | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [items, setItems] = useState<Notification[]>([]);
    const unread = items.filter((n) => !n.read_at).length;

    async function refresh() {
        if (!user || user.role === 'ADMIN') {
            setItems([]);
            return;
        }
        try {
            const list = await api.get<Notification[]>('/notifications');
            setItems(list);
        } catch {
            /* silencioso */
        }
    }

    useEffect(() => {
        // Ao deslogar (ou trocar de usuário), limpa as notificações na hora,
        // para nunca mostrar dados do usuário anterior.
        if (!user) {
            setItems([]);
            return;
        }
        // O administrador não recebe notificações (não é cliente): não abre a
        // linha em tempo real nem fica buscando avisos.
        if (user.role === 'ADMIN') {
            setItems([]);
            return;
        }
        setItems([]); // limpa ao entrar, antes de buscar as do usuário atual
        refresh();
        const token = tokenStore.get();
        const es = new EventSource(`/api/notifications/stream?token=${token}`);
        es.addEventListener('notification', (e) => {
            const n = JSON.parse((e as MessageEvent).data) as Notification;
            setItems((cur) => [n, ...cur]);
        });
        const poll = setInterval(refresh, 30000);
        return () => {
            es.close();
            clearInterval(poll);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    async function markRead(id: number) {
        await api.post(`/notifications/${id}/read`);
        setItems((cur) => cur.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)));
    }

    async function markAllRead() {
        await api.post('/notifications/read-all');
        setItems((cur) => cur.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
    }

    return (
        <NotificationContext.Provider value={{ items, unread, refresh, markRead, markAllRead }}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const ctx = useContext(NotificationContext);
    if (!ctx) throw new Error('useNotifications deve ser usado dentro de NotificationProvider');
    return ctx;
}