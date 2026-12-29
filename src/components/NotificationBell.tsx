import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useNotifications } from '@/contexts/NotificationContext';
import { BellIcon } from './Icons';

export function NotificationBell() {
    const { items, unread, markRead } = useNotifications();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [arrowLeft, setArrowLeft] = useState(16);
    const bellRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const recent = items.slice(0, 5);

    // Posiciona a "setinha" do card embaixo do sino, no celular e no desktop.
    useEffect(() => {
        if (!open) return;
        const update = () => {
            const bell = bellRef.current;
            const panel = panelRef.current;
            if (!bell || !panel) return;
            const b = bell.getBoundingClientRect();
            const p = panel.getBoundingClientRect();
            const center = b.left + b.width / 2 - p.left - 6; // 6 = metade da seta (12px)
            setArrowLeft(Math.max(10, Math.min(center, p.width - 22)));
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, [open]);

    return (
        <div className="relative">
            <button
                ref={bellRef}
                aria-label="Notificações"
                onClick={() => setOpen((o) => !o)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full text-text-muted transition hover:bg-ink-surface hover:text-text"
            >
                <BellIcon size={20} />
                {unread > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-on-solid">
                        {unread}
                    </span>
                )}
            </button>
            {open && (
                <>
                    <button
                        aria-label="Fechar notificações"
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() => setOpen(false)}
                    />
                    {/* No celular, o card ocupa a largura da tela; no desktop, abre
                        ancorado à direita do sino. A setinha aponta para o sino. */}
                    <div
                        ref={panelRef}
                        style={{ animation: 'menu-in 0.15s ease-out' }}
                        className="fixed inset-x-3 top-[4.25rem] z-50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80"
                    >
                        <span
                            aria-hidden="true"
                            className="absolute top-0 z-10 h-3 w-3 -translate-y-1/2 rotate-45 rounded-[2px] border-l border-t border-ink-border bg-ink-surface"
                            style={{ left: arrowLeft }}
                        />
                        <div className="max-h-[70vh] overflow-y-auto rounded-lg border border-ink-border bg-ink-surface p-2 shadow-xl sm:max-h-none">
                            {recent.length === 0 && (
                                <p className="p-3 text-sm text-text-muted">Nenhuma notificação.</p>
                            )}
                            {recent.map((n) => (
                                <button
                                    key={n.id}
                                    onClick={() => {
                                        markRead(n.id);
                                        setOpen(false);
                                        // Leva o cliente ao histórico de pedidos.
                                        navigate('/conta');
                                    }}
                                    className={`block w-full rounded p-2 text-left text-sm hover:bg-ink ${n.read_at ? '' : 'font-semibold'
                                        }`}
                                >
                                    <div className="text-accent">{n.title}</div>
                                    <div className="text-text-muted">{n.message}</div>
                                </button>
                            ))}
                            <Link
                                to="/notificacoes"
                                className="block p-2 text-center text-xs text-accent"
                                onClick={() => setOpen(false)}
                            >
                                Ver todas
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}