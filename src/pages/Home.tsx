import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ProductCard, type Product } from '@/components/ProductCard';
import { GamepadIcon, ZapIcon } from '@/components/Icons';

type Category = { id: number; name: string; slug: string };

export default function Home() {
    const { data: featured = [] } = useQuery({
        queryKey: ['products', 'featured'],
        queryFn: () => api.get<Product[]>('/products?featured=true'),
    });
    const { data: all = [] } = useQuery({
        queryKey: ['products', 'all'],
        queryFn: () => api.get<Product[]>('/products'),
    });
    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: () => api.get<Category[]>('/categories'),
    });

    return (
        <div className="mx-auto max-w-6xl px-4 py-5 sm:py-6">
            {/* Hero enxuto: sobra espaço para os destaques aparecerem já na 1ª tela. */}
            <section className="relative overflow-hidden rounded-2xl border border-ink-border bg-gradient-to-br from-accent/25 via-ink-surface to-ink p-5 sm:p-8 md:p-10">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl"
                />
                <div className="relative">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
                        <ZapIcon size={14} /> Entrega automatizada
                    </span>
                    <h1 className="mt-3 max-w-2xl text-2xl font-extrabold leading-tight sm:text-4xl md:text-5xl">
                        Sua loja de <span className="text-accent">games</span> em mídia digital
                    </h1>
                    <p className="mt-2 max-w-xl text-sm text-text-muted sm:mt-3 sm:text-base">
                        Licenças primária e secundária, pagamento no Pix ou cartão e o código de ativação
                        liberado na hora.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
                        <Link
                            to="/categoria/playstation-5"
                            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-on-solid transition hover:brightness-110 active:scale-[0.98] sm:px-6 sm:py-3 sm:text-base"
                        >
                            <GamepadIcon size={18} /> Ver PlayStation 5
                        </Link>
                        <a
                            href="#destaques"
                            className="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-ink-border px-4 py-2.5 text-sm font-semibold text-text transition hover:border-accent hover:text-accent sm:px-6 sm:py-3 sm:text-base"
                        >
                            Ver destaques
                        </a>
                    </div>
                </div>
            </section>

            {/* Destaques — logo abaixo do hero, em lugar de destaque. */}
            <section id="destaques" className="mt-6 scroll-mt-20">
                <div className="flex items-end justify-between">
                    <h2 className="text-lg font-bold sm:text-xl">Destaques</h2>
                    <a href="#todos" className="text-sm font-semibold text-accent transition hover:underline">
                        Ver todos
                    </a>
                </div>

                {/* Celular: carrossel (2 cards por vez) com rolagem leve e suave, respeitando
                    o padding da página. Desktop: grade. No máximo 6 destaques. */}
                <div className="no-scrollbar carousel mt-3 flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible lg:grid-cols-4">
                    {featured.slice(0, 6).map((p) => (
                        <div key={p.id} className="w-[45%] shrink-0 snap-start sm:w-auto">
                            <ProductCard product={p} />
                        </div>
                    ))}
                </div>
            </section>

            {/* Categorias */}
            <section className="mt-8">
                <h2 className="text-lg font-bold sm:text-xl">Categorias</h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {categories.map((c) => (
                        <Link
                            key={c.slug}
                            to={`/categoria/${c.slug}`}
                            className="group rounded-xl border border-ink-border bg-ink-surface p-4 text-center transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent/5"
                        >
                            <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent transition group-hover:bg-accent/25">
                                <GamepadIcon size={20} />
                            </span>
                            <span className="text-sm font-semibold">{c.name}</span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Todos os produtos */}
            <section id="todos" className="mt-10 scroll-mt-20">
                <h2 className="text-lg font-bold sm:text-xl">Todos os produtos</h2>
                <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {all.map((p) => (
                        <ProductCard key={p.id} product={p} />
                    ))}
                </div>
            </section>
        </div>
    );
}