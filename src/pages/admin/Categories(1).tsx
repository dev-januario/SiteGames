import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

type Category = { id: number; name: string; slug: string };

export default function AdminCategories() {
    const qc = useQueryClient();
    const [form, setForm] = useState({ name: '', slug: '' });
    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: () => api.get<Category[]>('/categories'),
    });
    const create = useMutation({
        mutationFn: () => api.post('/admin/categories', form),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
    });
    const remove = useMutation({
        mutationFn: (id: number) => api.del(`/admin/categories/${id}`),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
    });

    return (
        <div className="mx-auto max-w-3xl px-4 py-6">
            <h1 className="text-xl font-bold">Categorias</h1>
            <div className="mt-4 flex flex-col gap-2 md:flex-row">
                <input
                    placeholder="Nome"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="flex-1 rounded border border-ink-border bg-ink-surface px-3 py-2"
                />
                <input
                    placeholder="Slug"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="flex-1 rounded border border-ink-border bg-ink-surface px-3 py-2"
                />
                <button
                    onClick={() => create.mutate()}
                    className="rounded bg-accent px-4 py-2 font-semibold text-on-solid"
                >
                    Criar
                </button>
            </div>
            <ul className="mt-4 divide-y divide-ink-border rounded-lg border border-ink-border bg-ink-surface">
                {categories.map((c) => (
                    <li key={c.id} className="flex items-center justify-between p-3">
                        <span>
                            {c.name} <span className="text-text-muted">({c.slug})</span>
                        </span>
                        <button onClick={() => remove.mutate(c.id)} className="text-sm text-red-400">
                            Excluir
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}