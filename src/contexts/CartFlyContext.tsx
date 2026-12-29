import { createContext, useCallback, useContext, useState, type CSSProperties, type ReactNode } from 'react';

type FlyState = {
    id: number;
    x: number;
    y: number;
    tx: number;
    ty: number;
    image?: string;
};

type FlyCartState = {
    /** Anima um "clone" do produto saindo do botão até o ícone do carrinho. */
    fly: (origin: HTMLElement | null, image?: string) => void;
};

const CartFlyContext = createContext<FlyCartState | null>(null);

const SIZE = 48; // px (h-12 / w-12)

/**
 * Efeito visual "voar para o carrinho": desenha uma cópia do produto que sai do
 * botão clicado e voa até o ícone do carrinho no cabeçalho (elemento com
 * `id="cart-icon-target"`). É só enfeite — não muda o carrinho de verdade.
 */
export function CartFlyProvider({ children }: { children: ReactNode }) {
    const [flies, setFlies] = useState<FlyState[]>([]);

    const fly = useCallback((origin: HTMLElement | null, image?: string) => {
        if (!origin) return;
        const target = document.getElementById('cart-icon-target');
        const from = origin.getBoundingClientRect();
        const to = target?.getBoundingClientRect();

        const x = from.left + from.width / 2;
        const y = from.top + from.height / 2;
        const tx = to ? to.left + to.width / 2 : window.innerWidth - 32;
        const ty = to ? to.top + to.height / 2 : 32;

        const id = Date.now() + Math.random();
        setFlies((cur) => [...cur, { id, x, y, tx, ty, image }]);
        window.setTimeout(() => setFlies((cur) => cur.filter((f) => f.id !== id)), 800);
    }, []);

    return (
        <CartFlyContext.Provider value={{ fly }}>
            {children}
            {flies.map((f) => (
                <div
                    key={f.id}
                    aria-hidden="true"
                    className="pointer-events-none fixed z-[100] overflow-hidden rounded-lg border border-ink-border bg-ink-surface shadow-lg"
                    style={
                        {
                            left: f.x - SIZE / 2,
                            top: f.y - SIZE / 2,
                            width: SIZE,
                            height: SIZE,
                            ['--tx']: `${f.tx - f.x}px`,
                            ['--ty']: `${f.ty - f.y}px`,
                            animation: 'cart-fly 0.75s cubic-bezier(0.4, 0, 0.6, 1) forwards',
                        } as CSSProperties
                    }
                >
                    {f.image ? <img src={f.image} alt="" className="h-full w-full object-cover" /> : null}
                </div>
            ))}
        </CartFlyContext.Provider>
    );
}

export function useCartFly() {
    const ctx = useContext(CartFlyContext);
    if (!ctx) throw new Error('useCartFly deve ser usado dentro de CartFlyProvider');
    return ctx;
}