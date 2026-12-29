import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { formatBRL } from '@/lib/format';
import { CartIcon, CloseIcon, StoreIcon } from '@/components/Icons';

export default function Cart() {
    const { items, totalCents, remove } = useCart();
    const navigate = useNavigate();

    if (items.length === 0) {
        return (
            <div className="mx-auto max-w-md px-4 py-16 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/15 text-accent">
                    <CartIcon size={30} />
                </span>
                <h1 className="mt-4 text-xl font-bold">Seu carrinho está vazio</h1>
                <p className="mt-2 text-sm text-text-muted">
                    Que tal dar uma olhada nos nossos destaques? Tem jogo bom esperando por você. 🎮
                </p>
                <Link
                    to="/"
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-on-solid transition hover:brightness-110 active:scale-[0.98]"
                >
                    <StoreIcon size={18} /> Explorar a loja
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl px-4 py-6">
            <h1 className="text-xl font-bold">Carrinho</h1>
            <ul className="mt-4 divide-y divide-ink-border rounded-lg border border-ink-border bg-ink-surface">
                {items.map((i) => (
                    <li key={`${i.productId}-${i.licenseType}`} className="flex items-center gap-4 p-3">
                        <img src={i.coverImage} alt="" className="h-14 w-14 rounded object-cover" />
                        <div className="flex-1">
                            <p className="font-semibold">{i.title}</p>
                            <p className="text-xs text-text-muted">
                                Licença {i.licenseType === 'PRIMARY' ? 'Primária' : 'Secundária'}
                            </p>
                        </div>
                        <span className="font-bold text-brand">{formatBRL(i.unitPriceCents)}</span>
                        <button
                            onClick={() => remove(i.productId, i.licenseType)}
                            className="p-2 text-text-muted transition hover:text-red-400"
                            aria-label="Remover"
                        >
                            <CloseIcon size={18} />
                        </button>
                    </li>
                ))}
            </ul>
            <div className="mt-4 flex items-center justify-between">
                <span className="text-text-muted">Total</span>
                <span className="text-xl font-bold text-brand">{formatBRL(totalCents)}</span>
            </div>
            <button
                onClick={() => navigate('/checkout')}
                className="mt-4 w-full rounded bg-accent px-6 py-3 font-bold text-on-solid transition hover:brightness-110 active:scale-[0.98]"
            >
                Finalizar compra
            </button>
        </div>
    );
}