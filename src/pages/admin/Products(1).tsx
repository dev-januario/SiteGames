import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { formatBRL, reaisToCents, centsToReais } from '@/lib/format';
import { CheckIcon } from '@/components/Icons';

type AdminProduct = {
    id: number;
    title: string;
    slug: string;
    categoryId: number;
    priceFromCents: number;
    priceToCents: number;
    pixDiscountPercent: number;
    installments: number;
    primaryAvailable: boolean;
    secondaryAvailable: boolean;
    availability: string;
    featured: boolean;
    coverImage: string;
    gallery: string[];
    description: string;
};

type Category = { id: number; name: string };

type FormState = {
    title: string;
    slug: string;
    categoryId: number;
    priceFrom: string;
    priceTo: string;
    pixDiscountPercent: number;
    installments: number;
    primaryAvailable: boolean;
    secondaryAvailable: boolean;
    featured: boolean;
    availability: string;
    coverImage: string;
    gallery: string;
    description: string;
};

const EMPTY_FORM: FormState = {
    title: '',
    slug: '',
    categoryId: 1,
    priceFrom: '',
    priceTo: '',
    pixDiscountPercent: 0,
    installments: 12,
    primaryAvailable: true,
    secondaryAvailable: false,
    featured: false,
    availability: 'Imediata',
    coverImage: '',
    gallery: '',
    description: '',
};

/** Gera um slug simples a partir do título (usado no botão "gerar"). */
function slugify(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

export default function AdminProducts() {
    const qc = useQueryClient();
    const [form, setForm] = useState<FormState>(EMPTY_FORM);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [feedback, setFeedback] = useState('');

    const { data: products = [] } = useQuery({
        queryKey: ['admin-products'],
        queryFn: () => api.get<AdminProduct[]>('/products'),
    });
    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: () => api.get<Category[]>('/categories'),
    });

    function invalidate() {
        qc.invalidateQueries({ queryKey: ['admin-products'] });
        qc.invalidateQueries({ queryKey: ['products'] });
    }

    const save = useMutation({
        mutationFn: () => {
            const payload = {
                title: form.title,
                slug: form.slug || slugify(form.title),
                categoryId: Number(form.categoryId),
                priceFromCents: reaisToCents(form.priceFrom),
                priceToCents: reaisToCents(form.priceTo),
                pixDiscountPercent: Number(form.pixDiscountPercent),
                installments: Number(form.installments),
                primaryAvailable: form.primaryAvailable,
                secondaryAvailable: form.secondaryAvailable,
                featured: form.featured,
                availability: form.availability,
                coverImage: form.coverImage,
                gallery: form.gallery
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                description: form.description,
            };
            return editingId
                ? api.put(`/admin/products/${editingId}`, payload)
                : api.post('/admin/products', payload);
        },
        onSuccess: () => {
            invalidate();
            setFeedback(editingId ? 'Produto atualizado!' : 'Produto criado!');
            resetForm();
        },
        onError: (e: any) => setFeedback(`Erro: ${e.message}`),
    });

    const remove = useMutation({
        mutationFn: (id: number) => api.del(`/admin/products/${id}`),
        onSuccess: invalidate,
    });

    function resetForm() {
        setForm(EMPTY_FORM);
        setEditingId(null);
        setShowForm(false);
        setTimeout(() => setFeedback(''), 3000);
    }

    function startEdit(p: AdminProduct) {
        setForm({
            title: p.title,
            slug: p.slug,
            categoryId: p.categoryId,
            priceFrom: centsToReais(p.priceFromCents),
            priceTo: centsToReais(p.priceToCents),
            pixDiscountPercent: p.pixDiscountPercent,
            installments: p.installments,
            primaryAvailable: !!p.primaryAvailable,
            secondaryAvailable: !!p.secondaryAvailable,
            featured: !!p.featured,
            availability: p.availability,
            coverImage: p.coverImage,
            gallery: (p.gallery ?? []).join('\n'),
            description: p.description,
        });
        setEditingId(p.id);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const inputCls = 'rounded border border-ink-border bg-ink px-3 py-2 text-sm';
    const labelCls = 'grid gap-1 text-xs text-text-muted';

    return (
        <div className="mx-auto max-w-5xl px-4 py-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-bold">Produtos</h1>
                <button
                    onClick={() => (showForm ? resetForm() : setShowForm(true))}
                    className="rounded bg-accent px-4 py-2 text-sm font-semibold text-on-solid"
                >
                    {showForm ? 'Cancelar' : '+ Novo produto'}
                </button>
            </div>

            {feedback && <p className="mt-3 text-sm text-accent">{feedback}</p>}

            {showForm && (
                <div className="mt-4 grid gap-3 rounded-lg border border-ink-border bg-ink-surface p-4 md:grid-cols-2">
                    <label className={labelCls}>
                        Título
                        <input
                            className={inputCls}
                            placeholder="Ex.: Battlefield 6 | PlayStation 5"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                        />
                    </label>
                    <label className={labelCls}>
                        Slug (URL) — deixe vazio para gerar do título
                        <input
                            className={inputCls}
                            placeholder="battlefield-6-playstation-5"
                            value={form.slug}
                            onChange={(e) => setForm({ ...form, slug: e.target.value })}
                        />
                    </label>
                    <label className={labelCls}>
                        Categoria
                        <select
                            className={inputCls}
                            value={form.categoryId}
                            onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                        >
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className={labelCls}>
                        Disponibilidade
                        <input
                            className={inputCls}
                            placeholder="Imediata"
                            value={form.availability}
                            onChange={(e) => setForm({ ...form, availability: e.target.value })}
                        />
                    </label>
                    <label className={labelCls}>
                        Preço "de" (R$)
                        <input
                            className={inputCls}
                            placeholder="349,90"
                            value={form.priceFrom}
                            onChange={(e) => setForm({ ...form, priceFrom: e.target.value })}
                        />
                    </label>
                    <label className={labelCls}>
                        Preço "por" (R$) — preço de venda
                        <input
                            className={inputCls}
                            placeholder="89,57"
                            value={form.priceTo}
                            onChange={(e) => setForm({ ...form, priceTo: e.target.value })}
                        />
                    </label>
                    <label className={labelCls}>
                        Desconto no Pix (%)
                        <input
                            type="number"
                            className={inputCls}
                            value={form.pixDiscountPercent}
                            onChange={(e) =>
                                setForm({ ...form, pixDiscountPercent: Number(e.target.value) })
                            }
                        />
                    </label>
                    <label className={labelCls}>
                        Parcelamento (nº de parcelas)
                        <input
                            type="number"
                            className={inputCls}
                            value={form.installments}
                            onChange={(e) => setForm({ ...form, installments: Number(e.target.value) })}
                        />
                    </label>
                    <label className={`${labelCls} md:col-span-2`}>
                        Imagem de capa (URL)
                        <input
                            className={inputCls}
                            placeholder="https://.../capa.jpg"
                            value={form.coverImage}
                            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                        />
                    </label>
                    <label className={`${labelCls} md:col-span-2`}>
                        Galeria (uma URL por linha)
                        <textarea
                            className={`${inputCls} min-h-20`}
                            placeholder={'https://.../img1.jpg\nhttps://.../img2.jpg'}
                            value={form.gallery}
                            onChange={(e) => setForm({ ...form, gallery: e.target.value })}
                        />
                    </label>
                    <label className={`${labelCls} md:col-span-2`}>
                        Descrição
                        <textarea
                            className={`${inputCls} min-h-24`}
                            placeholder="Detalhes do produto, licenças, observações..."
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                    </label>

                    <div className="flex flex-wrap gap-4 md:col-span-2">
                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={form.primaryAvailable}
                                onChange={(e) => setForm({ ...form, primaryAvailable: e.target.checked })}
                            />
                            Licença Primária
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={form.secondaryAvailable}
                                onChange={(e) => setForm({ ...form, secondaryAvailable: e.target.checked })}
                            />
                            Licença Secundária
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={form.featured}
                                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                            />
                            Destacar na home
                        </label>
                    </div>

                    <div className="flex items-center gap-3 md:col-span-2">
                        <button
                            onClick={() => save.mutate()}
                            disabled={save.isPending || !form.title}
                            className="flex items-center gap-2 rounded bg-accent px-5 py-2.5 font-semibold text-on-solid disabled:opacity-50"
                        >
                            <CheckIcon size={18} />
                            {editingId ? 'Salvar alterações' : 'Criar produto'}
                        </button>
                        {form.coverImage && (
                            <img
                                src={form.coverImage}
                                alt="Prévia da capa"
                                className="h-14 w-14 rounded object-cover"
                            />
                        )}
                    </div>
                </div>
            )}

            <ul className="mt-6 divide-y divide-ink-border rounded-lg border border-ink-border bg-ink-surface">
                {products.length === 0 && (
                    <li className="p-4 text-sm text-text-muted">Nenhum produto cadastrado.</li>
                )}
                {products.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 p-3">
                        {p.coverImage && (
                            <img src={p.coverImage} alt="" className="h-12 w-12 rounded object-cover" />
                        )}
                        <div className="flex-1">
                            <p className="font-semibold">{p.title}</p>
                            <p className="text-xs text-text-muted">
                                {formatBRL(p.priceToCents)}
                                {p.featured ? ' · destaque' : ''}
                            </p>
                        </div>
                        <button
                            onClick={() => startEdit(p)}
                            className="rounded border border-ink-border px-3 py-1.5 text-sm text-accent"
                        >
                            Editar
                        </button>
                        <button
                            onClick={() => remove.mutate(p.id)}
                            className="rounded border border-ink-border px-3 py-1.5 text-sm text-red-400"
                        >
                            Excluir
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}