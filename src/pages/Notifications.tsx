import { useNavigate } from 'react-router-dom';
import { useNotifications } from '@/contexts/NotificationContext';
import { formatDateTimeBR } from '@/lib/format';

export default function Notifications() {
    const { items, markRead, markAllRead } = useNotifications();
    const navigate = useNavigate();
    return (
        <div className="mx-auto max-w-2xl px-4 py-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold">Notificações</h1>
                {items.length > 0 && (
                    <button onClick={markAllRead} className="text-sm text-accent">
                        Marcar todas como lidas
                    </button>
                )}
            </div>
            {items.length === 0 ? (
                <p className="mt-4 text-text-muted">Nenhuma notificação.</p>
            ) : (
                <ul className="mt-4 divide-y divide-ink-border rounded-lg border border-ink-border bg-ink-surface">
                    {items.map((n) => (
                        <li key={n.id} className={`p-3 ${n.read_at ? '' : 'bg-ink'}`}>
                            <button
                                onClick={() => {
                                    markRead(n.id);
                                    // Leva o cliente ao histórico de pedidos.
                                    navigate('/conta');
                                }}
                                className="w-full text-left"
                            >
                                <p className="font-semibold text-accent">{n.title}</p>
                                <p className="text-sm text-text-muted">{n.message}</p>
                                <p className="mt-1 text-xs text-text-muted">
                                    {formatDateTimeBR(n.created_at)}
                                </p>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}