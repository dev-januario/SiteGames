import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { formatBRL } from '@/lib/format';

type Method = 'PIX' | 'CARD';

export default function Checkout() {
    const { items, totalCents, clear } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const qc = useQueryClient();
    const [method, setMethod] = useState<Method>('PIX');
    const [pix, setPix] = useState<{ copiaECola: string } | null>(null);
    const [card, setCard] = useState({ number: '', holder: '', exp: '', cvv: '' });
    const [orderId, setOrderId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Total com o desconto do Pix (quando o pagamento é no Pix).
    const pixTotalCents = items.reduce(
        (s, i) => s + Math.round(i.unitPriceCents * (1 - (i.pixDiscountPercent ?? 0) / 100)),
        0,
    );
    const displayTotal = method === 'PIX' ? pixTotalCents : totalCents;
    const pixSavings = totalCents - pixTotalCents;

    async function createOrder() {
        setError('');
        setLoading(true);
        try {
            const order = await api.post<{ id: number }>('/orders', {
                items: items.map((i) => ({ productId: i.productId, licenseType: i.licenseType })),
                paymentMethod: method,
            });
            setOrderId(order.id);
            // O pedido passa a aparecer em "Histórico de compras" (Minha conta).
            qc.invalidateQueries({ queryKey: ['my-orders'] });
            if (method === 'PIX') {
                const charge = await api.post<{ copiaECola: string }>('/payments/pix', { orderId: order.id });
                setPix(charge);
            } else {
                const res = await api.post<{ approved: boolean }>('/payments/card', { orderId: order.id, card });
                if (res.approved) {
                    clear();
                    navigate(`/conta/pedido/${order.id}`);
                }
            }
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    if (!user) return <p className="p-8">Faça login para finalizar.</p>;
    if (items.length === 0 && !orderId) return <p className="p-8 text-text-muted">Carrinho vazio.</p>;

    return (
        <div className="mx-auto max-w-2xl px-4 py-6">
            <h1 className="text-xl font-bold">Checkout</h1>
            <div className="mt-4 rounded-lg border border-ink-border bg-ink-surface p-4">
                <p className="flex items-center justify-between">
                    <span>Total</span>
                    <span className="text-right">
                        {method === 'PIX' && pixSavings > 0 && (
                            <span className="mr-2 text-sm text-text-muted line-through">
                                {formatBRL(totalCents)}
                            </span>
                        )}
                        <span className="font-bold text-brand">{formatBRL(displayTotal)}</span>
                    </span>
                </p>
                {method === 'PIX' && pixSavings > 0 && (
                    <p className="mt-1 text-right text-xs font-semibold text-success">
                        Economia de {formatBRL(pixSavings)} no Pix 🎉
                    </p>
                )}
            </div>

            {!pix && !orderId && (
                <>
                    <div className="mt-4 flex gap-2">
                        <button
                            onClick={() => setMethod('PIX')}
                            className={`flex-1 rounded border px-4 py-2 ${method === 'PIX' ? 'border-accent text-accent' : 'border-ink-border text-text-muted'
                                }`}
                        >
                            Pix
                        </button>
                        <button
                            onClick={() => setMethod('CARD')}
                            className={`flex-1 rounded border px-4 py-2 ${method === 'CARD' ? 'border-accent text-accent' : 'border-ink-border text-text-muted'
                                }`}
                        >
                            Cartão de crédito/débito
                        </button>
                    </div>

                    {method === 'CARD' && (
                        <div className="mt-4 grid gap-2">
                            <input
                                placeholder="Número do cartão"
                                value={card.number}
                                onChange={(e) => setCard({ ...card, number: e.target.value })}
                                className="rounded border border-ink-border bg-ink px-3 py-2"
                            />
                            <input
                                placeholder="Nome impresso"
                                value={card.holder}
                                onChange={(e) => setCard({ ...card, holder: e.target.value })}
                                className="rounded border border-ink-border bg-ink px-3 py-2"
                            />
                            <div className="flex gap-2">
                                <input
                                    placeholder="Validade (MM/AA)"
                                    value={card.exp}
                                    onChange={(e) => setCard({ ...card, exp: e.target.value })}
                                    className="flex-1 rounded border border-ink-border bg-ink px-3 py-2"
                                />
                                <input
                                    placeholder="CVV"
                                    value={card.cvv}
                                    onChange={(e) => setCard({ ...card, cvv: e.target.value })}
                                    className="w-24 rounded border border-ink-border bg-ink px-3 py-2"
                                />
                            </div>
                        </div>
                    )}

                    {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
                    <button
                        onClick={createOrder}
                        disabled={loading}
                        className="mt-4 w-full rounded bg-accent px-6 py-3 font-bold text-on-solid transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
                    >
                        {loading ? 'Processando…' : method === 'PIX' ? 'Gerar Pix' : 'Pagar com cartão'}
                    </button>
                </>
            )}

            {pix && orderId && (
                <div className="mt-4 rounded-lg border border-ink-border bg-ink-surface p-4">
                    <h2 className="font-bold">Pague com Pix</h2>
                    <p className="mt-2 text-sm text-text-muted">Copie o código abaixo no seu banco:</p>
                    <code className="mt-2 block break-all rounded bg-ink p-3 text-xs">{pix.copiaECola}</code>
                    <p className="mt-3 text-sm text-text-muted">
                        Após o pagamento, o admin confirma e o código de ativação aparece no seu pedido.
                    </p>
                    <button
                        onClick={() => {
                            clear();
                            navigate(`/conta/pedido/${orderId}`);
                        }}
                        className="mt-4 w-full rounded bg-accent px-6 py-3 font-bold text-on-solid"
                    >
                        Acompanhar meu pedido
                    </button>
                </div>
            )}
        </div>
    );
}