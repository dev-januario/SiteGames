import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type LicenseType = 'PRIMARY' | 'SECONDARY';
export type CartItem = {
    productId: number;
    title: string;
    slug: string;
    coverImage: string;
    licenseType: LicenseType;
    unitPriceCents: number;
    /** Desconto no Pix do produto (%), usado para calcular o total no checkout. */
    pixDiscountPercent?: number;
};
type CartState = {
    items: CartItem[];
    count: number;
    totalCents: number;
    add: (item: CartItem) => void;
    remove: (productId: number, licenseType: LicenseType) => void;
    clear: () => void;
};

const CartContext = createContext<CartState | null>(null);
const KEY = 'sitegames_cart';

export function CartProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<CartItem[]>(() => {
        try {
            return JSON.parse(localStorage.getItem(KEY) ?? '[]');
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(KEY, JSON.stringify(items));
    }, [items]);

    const add = (item: CartItem) =>
        setItems((cur) =>
            cur.some((i) => i.productId === item.productId && i.licenseType === item.licenseType)
                ? cur
                : [...cur, item],
        );

    const remove = (productId: number, licenseType: LicenseType) =>
        setItems((cur) => cur.filter((i) => !(i.productId === productId && i.licenseType === licenseType)));

    const clear = () => setItems([]);

    const count = items.length;
    const totalCents = items.reduce((s, i) => s + i.unitPriceCents, 0);

    return (
        <CartContext.Provider value={{ items, count, totalCents, add, remove, clear }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider');
    return ctx;
}