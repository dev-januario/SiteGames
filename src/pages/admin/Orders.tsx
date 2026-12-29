import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatBRL } from '@/lib/format';

const STATUSES = [
    'AWAITING_PAYMENT',
    'UNDER_REVIEW',
    'PAYMENT_CONFIRMED',
    'PAYMENT_COMPLETED',
    'CANCELED',
    'REFUNDED',
];
const LABELS: Record<string, string> = {
    AWAITING_PAYMENT: 'Aguardando pagamento',
    UNDER_REVIEW: 'Em análise',
    PAYMENT_CONFIRMED: 'Pagamento confirmado',
    PAYMENT_COMPLETED: 'Pagamento concluído',
    CANCELED: 'Cancelado',
    REFUNDED: 'Reembolsado',
};

type Order = {
    id: number;
    totalCents: number;
    status: string;
    statusLabel: string;
    paymentMethod: string;
    items: { title: string; activationCode: string | null }[];
};

export default function AdminOrders() {
    const qc = useQueryClient();
    const [filter, setFilter] = useState('');
    const { data: orders = [] } = useQuery({
        queryKey: ['admin-orders', filter],
        queryFn: () => api.get<Order[]>(`/admin/orders${filter ? `?status=${filter}` : ''}`),
    });
    const mutation = useMutation({
        mutationFn: ({ id, status }: { id: number; status: string }) =>
            api.patch(`/admin/orders/${id}/status`, { status }),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-orders'] }),
    });

    return (
        <div className="mx-auto max-w-5xl px-4 py-6">
            <h1 className="text-xl font-bold">Pedidos</h1>
            <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="mt-3 rounded border border-ink-border bg-ink-surface px-3 py-2"
            >
                <option value="">Todos os status</option>
                {STATUSES.map((s) => (
                    <option key={s} value={s}>
                        {LABELS[s]}
                    </option>
                ))}
            </select>

            <div className="mt-4 space-y-3">
                {orders.length === 0 && <p className="text-text-muted">Nenhum pedido.</p>}
                {orders.map((o) => (
                    <div key={o.id} className="rounded-lg border border-ink-border bg-ink-surface p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="font-semibold">Pedido #{o.id}</p>
                                <p className="text-xs text-text-muted">
                                    {o.paymentMethod} · {formatBRL(o.totalCents)} · {o.statusLabel}
                                </p>
                            </div>
                            <select
                                value={o.status}
                                onChange={(e) => mutation.mutate({ id: o.id, status: e.target.value })}
                                className="rounded border border-ink-border bg-ink px-3 py-2 text-sm"
                            >
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                        {LABELS[s]}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <ul className="mt-2 text-sm text-text-muted">
                            {o.items.map((it, idx) => (
                                <li key={idx}>
                                    {it.title}{' '}
                                    {it.activationCode ? <span className="text-success">— {it.activationCode}</span> : ''}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}