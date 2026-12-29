import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ProductCard, type Product } from '@/components/ProductCard';

export default function Category() {
    const { slug } = useParams();
    const [sort, setSort] = useState('relevance');
    const [search, setSearch] = useState('');
    const { data = [], isLoading } = useQuery({
        queryKey: ['products', slug, sort, search],
        queryFn: () => {
            const qs = new URLSearchParams({ category: slug ?? '' });
            if (sort !== 'relevance') qs.set('sort', sort);
            if (search) qs.set('search', search);
            return api.get<Product[]>(`/products?${qs.toString()}`);
        },
    });

    return (
        <div className="mx-auto max-w-6xl px-4 py-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar nesta categoria…"
                    className="flex-1 rounded border border-ink-border bg-ink-surface px-3 py-2"
                />
                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="rounded border border-ink-border bg-ink-surface px-3 py-2"
                >
                    <option value="relevance">Relevância</option>
                    <option value="price_asc">Menor preço</option>
                    <option value="price_desc">Maior preço</option>
                </select>
            </div>
            {isLoading ? (
                <p className="mt-6 text-text-muted">Carregando…</p>
            ) : data.length === 0 ? (
                <p className="mt-6 text-text-muted">Nenhum produto encontrado.</p>
            ) : (
                <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                    {data.map((p) => (
                        <ProductCard key={p.id} product={p} />
                    ))}
                </div>
            )}
        </div>
    );
}