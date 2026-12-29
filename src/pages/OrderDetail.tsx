import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatBRL, formatDateTimeBR } from '@/lib/format';
import { OrderTimeline } from '@/components/OrderTimeline';
import { CheckIcon, CopyIcon, LockIcon } from '@/components/Icons';

type Item = {
    id: number;
    title: string;
    licenseType: string;
    unitPriceCents: number;
    activationCode: string | null;
};
type Order = {
    id: number;
    totalCents: number;
    status: string;
    statusLabel: string;
    createdAt: string;
    items: Item[];
};

export default function OrderDetail() {
    const { id } = useParams();
    const [copied, setCopied] = useState<number | null>(null);
    const { data: order, isLoading } = useQuery({
        queryKey: ['order', id],
        queryFn: () => api.get<Order>(`/orders/me/${id}`),
        refetchInterval: 20000,
    });

    if (isLoading || !order) return <p className="p-8 text-text-muted">Carregando…</p>;

    function copy(item: Item) {
        if (!item.activationCode) return;
        navigator.clipboard?.writeText(item.activationCode);
        setCopied(item.id);
    }

    return (
        <div className="mx-auto max-w-3xl px-4 py-6">
            <h1 className="text-xl font-bold">Pedido #{order.id}</h1>
            <p className="text-sm text-text-muted">{formatDateTimeBR(order.createdAt)}</p>

            <div className="mt-4 rounded-lg border border-ink-border bg-ink-surface p-4">
                <h2 className="font-bold">Status do pagamento</h2>
                <OrderTimeline status={order.status} />
            </div>

            <h2 className="mt-6 font-bold">Itens</h2>
            <ul className="mt-2 divide-y divide-ink-border rounded-lg border border-ink-border bg-ink-surface">
                {order.items.map((it) => (
                    <li key={it.id} className="p-3">
                        <div className="flex items-center justify-between">
                            <span className="font-semibold">{it.title}</span>
                            <span className="text-brand">{formatBRL(it.unitPriceCents)}</span>
                        </div>
                        <p className="text-xs text-text-muted">
                            Licença {it.licenseType === 'PRIMARY' ? 'Primária' : 'Secundária'}
                        </p>
                        <div className="mt-2">
                            {it.activationCode ? (
                                <div className="flex flex-wrap items-center gap-2">
                                    <code className="rounded bg-ink px-2 py-1 text-sm text-success">
                                        {it.activationCode}
                                    </code>
                                    <button
                                        onClick={() => copy(it)}
                                        className="flex items-center gap-1 text-xs text-accent"
                                    >
                                        {copied === it.id ? (
                                            <>
                                                <CheckIcon size={14} /> Copiado
                                            </>
                                        ) : (
                                            <>
                                                <CopyIcon size={14} /> Copiar
                                            </>
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <p className="flex items-center gap-1 text-xs text-text-muted">
                                    <LockIcon size={12} />
                                    Código disponível após a confirmação do pagamento
                                </p>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}