import { useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PriceTag } from '@/components/PriceTag';
import { LicenseSelector } from '@/components/LicenseSelector';
import { CheckIcon, InfoIcon, TrashIcon } from '@/components/Icons';
import { useCart, type LicenseType } from '@/contexts/CartContext';
import { useCartFly } from '@/contexts/CartFlyContext';
import { useAuth } from '@/contexts/AuthContext';

type Detail = {
    id: number;
    title: string;
    slug: string;
    description: string;
    coverImage: string;
    gallery: string[];
    videoUrl: string | null;
    availability: string;
    priceFromCents: number;
    priceToCents: number;
    pixDiscountPercent: number;
    installments: number;
    primaryAvailable: boolean;
    secondaryAvailable: boolean;
};

export default function Product() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const { add, remove, items } = useCart();
    const { fly } = useCartFly();
    const buyRef = useRef<HTMLButtonElement>(null);
    const [license, setLicense] = useState<LicenseType>('PRIMARY');
    const [main, setMain] = useState<string | null>(null);

    const { data: p, isLoading } = useQuery({
        queryKey: ['product', slug],
        queryFn: () => api.get<Detail>(`/products/${slug}`),
    });

    if (isLoading || !p) return <p className="p-8 text-text-muted">Carregando…</p>;

    const images = p.gallery.length ? p.gallery : [p.coverImage];
    const current = main ?? images[0];

    // Cada licença só pode ser adicionada uma vez por jogo.
    const inCartPrimary = items.some((i) => i.productId === p.id && i.licenseType === 'PRIMARY');
    const inCartSecondary = items.some((i) => i.productId === p.id && i.licenseType === 'SECONDARY');
    const inCart = items.some((i) => i.productId === p.id && i.licenseType === license);
    const hasSelectableLicense =
        (p.primaryAvailable && !inCartPrimary) || (p.secondaryAvailable && !inCartSecondary);

    function handleAdd() {
        // Só quem está logado pode comprar. Visitante vai para o login e volta.
        if (!user) {
            navigate('/login', { state: { from: location.pathname } });
            return;
        }
        if (inCart) return; // já está no carrinho: não adiciona de novo
        add({
            productId: p!.id,
            title: p!.title,
            slug: p!.slug,
            coverImage: p!.coverImage,
            licenseType: license,
            unitPriceCents: p!.priceToCents,
            pixDiscountPercent: p!.pixDiscountPercent,
        });
        // Enfeite: o produto "voa" do botão até o carrinho.
        fly(buyRef.current, p!.coverImage);
    }

    function handleRemove() {
        remove(p!.id, license);
    }

    return (
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-6 md:grid-cols-2">
            <div>
                <img
                    src={current}
                    alt={p.title}
                    className="w-full rounded-lg border border-ink-border bg-ink-surface"
                />
                <div className="mt-2 flex gap-2">
                    {images.map((img) => (
                        <button
                            key={img}
                            onClick={() => setMain(img)}
                            className={`h-16 w-16 overflow-hidden rounded border ${current === img ? 'border-accent' : 'border-ink-border'
                                }`}
                        >
                            <img src={img} alt="" className="h-full w-full object-cover" />
                        </button>
                    ))}
                </div>
            </div>
            <div>
                <h1 className="text-2xl font-bold">{p.title}</h1>
                <p className="mt-1 text-sm text-success">Disponibilidade: {p.availability}</p>
                <div className="mt-4">
                    <PriceTag
                        fromCents={p.priceFromCents}
                        toCents={p.priceToCents}
                        pixPercent={p.pixDiscountPercent}
                        installments={p.installments}
                    />
                </div>

                {hasSelectableLicense && (
                    <div className="mt-4">
                        <p className="mb-2 text-sm font-semibold">Licença</p>
                        <LicenseSelector
                            primaryAvailable={p.primaryAvailable && !inCartPrimary}
                            secondaryAvailable={p.secondaryAvailable && !inCartSecondary}
                            value={license}
                            onChange={setLicense}
                        />
                    </div>
                )}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                        ref={buyRef}
                        onClick={handleAdd}
                        disabled={inCart}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-6 py-3 font-bold text-on-solid transition duration-200 ease-out disabled:cursor-not-allowed md:flex-none ${inCart ? 'bg-success/80' : 'bg-success hover:scale-[1.02] hover:brightness-110 active:scale-95'
                            }`}
                    >
                        {!user ? (
                            'Entrar para comprar'
                        ) : inCart ? (
                            <>
                                <CheckIcon size={18} /> No carrinho
                            </>
                        ) : (
                            'Comprar'
                        )}
                    </button>

                    {inCart && (
                        <button
                            onClick={handleRemove}
                            className="flex items-center justify-center gap-2 rounded-lg border border-red-400/60 px-5 py-3 font-semibold text-red-400 transition duration-200 hover:border-red-400 hover:bg-red-500/10 active:scale-95"
                        >
                            <TrashIcon size={18} /> Remover
                        </button>
                    )}
                </div>

                {inCart && (
                    <p className="mt-3 flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/10 p-3 text-xs text-text-muted">
                        <InfoIcon size={16} className="mt-0.5 shrink-0 text-accent" />
                        <span>
                            Este jogo já está no carrinho. Só é possível liberar{' '}
                            <strong className="text-text">uma licença por jogo por vez</strong> — remova o
                            item do carrinho para trocar o tipo de licença.
                        </span>
                    </p>
                )}

                {inCart && (
                    <button
                        onClick={() => navigate('/carrinho')}
                        className="mt-3 text-sm font-semibold text-accent transition hover:underline"
                    >
                        Ir para o carrinho →
                    </button>
                )}

                <div className="mt-6 border-t border-ink-border pt-4 text-sm text-text-muted">
                    <p className="whitespace-pre-line">{p.description}</p>
                </div>
            </div>
        </div>
    );
}