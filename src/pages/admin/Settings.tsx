import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CheckIcon } from '@/components/Icons';
import { useAuth, type User } from '@/contexts/AuthContext';

const FIELDS: [string, string][] = [
    ['store_name', 'Nome da loja'],
    ['logo_url', 'URL do logo'],
    ['color_black', 'Cor preto'],
    ['color_orange', 'Cor laranja'],
    ['color_blue', 'Cor azul'],
    ['contact_phone', 'Telefone'],
    ['contact_email', 'E-mail'],
    ['footer_text', 'Texto do rodapé'],
];

export default function AdminSettings() {
    const qc = useQueryClient();
    const { data } = useQuery({
        queryKey: ['settings'],
        queryFn: () => api.get<Record<string, string>>('/settings'),
    });
    const [form, setForm] = useState<Record<string, string>>({});
    useEffect(() => {
        if (data) setForm(data);
    }, [data]);

    const save = useMutation({
        mutationFn: () => api.put('/admin/settings', form),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['settings'] }),
    });

    return (
        <div className="mx-auto max-w-2xl px-4 py-6">
            <h1 className="text-xl font-bold">Configurações da loja</h1>
            <div className="mt-4 grid gap-3">
                {FIELDS.map(([key, label]) => (
                    <label key={key} className="grid gap-1 text-sm">
                        <span className="text-text-muted">{label}</span>
                        <input
                            value={form[key] ?? ''}
                            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                            className="rounded border border-ink-border bg-ink-surface px-3 py-2"
                        />
                    </label>
                ))}
            </div>
            <button
                onClick={() => save.mutate()}
                className={`mt-4 flex items-center gap-2 rounded px-6 py-3 font-bold text-on-solid ${save.isSuccess ? 'bg-success' : 'bg-accent'
                    }`}
            >
                {save.isSuccess ? (
                    <>
                        <CheckIcon size={18} /> Salvo
                    </>
                ) : (
                    'Salvar'
                )}
            </button>

            <AdminCredentials />
        </div>
    );
}

/** Seção para o administrador editar os próprios dados de acesso. */
function AdminCredentials() {
    const { user, setSession } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
        }
    }, [user]);

    const save = useMutation({
        mutationFn: () =>
            api.patch<{ user: User; token: string }>('/admin/profile', {
                name,
                email,
                ...(newPassword ? { currentPassword, newPassword } : {}),
            }),
        onSuccess: (r) => {
            setSession(r.user, r.token); // mantém a sessão com os dados novos
            setCurrentPassword('');
            setNewPassword('');
            setError('');
            setMessage('Dados de acesso atualizados!');
            setTimeout(() => setMessage(''), 3000);
        },
        onError: (e: any) => {
            setMessage('');
            setError(e.message);
        },
    });

    const inputCls = 'rounded border border-ink-border bg-ink-surface px-3 py-2';

    return (
        <section className="mt-10 border-t border-ink-border pt-6">
            <h2 className="text-lg font-bold">Acesso do administrador</h2>
            <p className="mt-1 text-sm text-text-muted">
                Altere o seu login (usuário), nome e senha. Para trocar a senha, informe a senha atual.
            </p>

            <div className="mt-4 grid gap-3">
                <label className="grid gap-1 text-sm">
                    <span className="text-text-muted">Nome</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                </label>
                <label className="grid gap-1 text-sm">
                    <span className="text-text-muted">Login (usuário ou e-mail)</span>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                </label>
                <label className="grid gap-1 text-sm">
                    <span className="text-text-muted">Senha atual (só para trocar a senha)</span>
                    <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className={inputCls}
                        autoComplete="current-password"
                    />
                </label>
                <label className="grid gap-1 text-sm">
                    <span className="text-text-muted">Nova senha (mín. 6 caracteres)</span>
                    <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={inputCls}
                        autoComplete="new-password"
                    />
                </label>
            </div>

            {message && <p className="mt-3 text-sm text-accent">{message}</p>}
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

            <button
                onClick={() => save.mutate()}
                disabled={save.isPending}
                className="mt-4 flex items-center gap-2 rounded bg-accent px-6 py-3 font-bold text-on-solid disabled:opacity-50"
            >
                <CheckIcon size={18} />
                Salvar acesso
            </button>
        </section>
    );
}