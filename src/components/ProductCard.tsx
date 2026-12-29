import { Link } from 'react-router-dom';
import { PriceTag } from './PriceTag';

export type Product = {
    id: number;
    title: string;
    slug: string;
    coverImage: string;
    priceFromCents: number;
    priceToCents: number;
    pixDiscountPercent: number;
    installments: number;
    availability: string;
    categoryName?: string | null;
};

export function ProductCard({ product }: { product: Product }) {
    return (
        <Link
            to={`/produto/${product.slug}`}
            className="group flex flex-col overflow-hidden rounded-lg border border-ink-border bg-ink-surface transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-lg"
        >
            <img
                src={product.coverImage}
                alt={product.title}
                loading="lazy"
                className="aspect-square w-full object-cover transition group-hover:scale-105"
            />
            <div className="flex flex-1 flex-col gap-2 p-3">
                <h3 className="line-clamp-2 text-sm font-semibold">{product.title}</h3>
                <PriceTag
                    fromCents={product.priceFromCents}
                    toCents={product.priceToCents}
                    pixPercent={product.pixDiscountPercent}
                    installments={product.installments}
                />
            </div>
        </Link>
    );
}