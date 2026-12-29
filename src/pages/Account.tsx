import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth, type User } from '@/contexts/AuthContext';
import { formatBRL, formatDateTimeBR } from '@/lib/format';
import { CheckIcon } from '@/components/Icons';

type Order = {
    id: number;
    totalCents: number;
    status: string;
    statusLabel: string;
    createdAt: string;
};

/** Cor do "selo" de status do pedido. */
function statusChipClass(status: string): string {
    if (status === 'PAYMENT_COMPLETED' || status === 'PAYMENT_CONFIRMED') return 'bg-success/15 text-success';
    if (status === 'CANCELED' || status === 'REFUNDED') return 'bg-red-500/15 text-red-400';
    return 'bg-accent/15 text-accent';
}

export default function Account() {
    const { user } = useAuth();
    const { data: orders = [], isLoading } = useQuery({
        queryKey: ['my-orders'],
        queryFn: () => api.get<Order[]>('/orders/me'),
        // Sempre recarrega ao abrir a página: assim um pedido recém-criado no
        // checkout aparece aqui na hora.
        refetchOnMount: 'always',
    });

    return (
        <div className="mx-auto max-w-3xl px-4 py-6">
            <h1 className="text-xl font-bold">Minha conta</h1>
            <p className="text-sm text-text-muted">
                Olá, {user?.name}. Aqui você atualiza seus dados e acompanha seus pedidos.
            </p>

            <ProfileForm />

            <h2 className="mt-8 text-lg font-bold">Histórico de compras</h2>
            {isLoading ? (
                <p className="mt-3 text-text-muted">Carregando…</p>
            ) : orders.length === 0 ? (
                <p className="mt-3 text-text-muted">Você ainda não fez pedidos.</p>
            ) : (
                <ul className="mt-3 divide-y divide-ink-border rounded-xl border border-ink-border bg-ink-surface">
                    {orders.map((o) => (
                        <li key={o.id} className="flex items-center justify-between gap-3 p-3">
                            <div className="min-w-0">
                                <Link
                                    to={`/conta/pedido/${o.id}`}
                                    className="font-semibold text-accent hover:underline"
                                >
                                    Pedido #{o.id}
                                </Link>
                                <p className="text-xs text-text-muted">
                                    {formatDateTimeBR(o.createdAt)}
                                </p>
                                <span
                                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusChipClass(o.status)}`}
                                >
                                    {o.statusLabel}
                                </span>
                            </div>
                            <p className="shrink-0 font-bold text-brand">{formatBRL(o.totalCents)}</p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/** Formulário de dados do cliente (nome, e-mail, telefone e senha). */
function ProfileForm() {
    const { user, setSession } = useAuth();
    const [name, setName] = useState(user?.name ?? '');
    const [email, setEmail] = useState(user?.email ?? '');
    const [phone, setPhone] = useState(user?.phone ?? '');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
            setPhone(user.phone ?? '');
        }
    }, [user]);

    const save = useMutation({
        mutationFn: () =>
            api.patch<{ user: User; token: string }>('/account/profile', {
                name,
                email,
                phone,
                ...(newPassword ? { currentPassword, newPassword } : {}),
            }),
        onSuccess: (r) => {
            setSession(r.user, r.token); // mantém a sessão com os dados novos
            setCurrentPassword('');
            setNewPassword('');
            setError('');
            setMessage('Dados atualizados!');
            setTimeout(() => setMessage(''), 3000);
        },
        onError: (e: any) => {
            setMessage('');
            setError(e.message);
        },
    });

    const inputCls =
        'rounded-lg border border-ink-border bg-ink px-3 py-2 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30';
    const labelCls = 'grid gap-1 text-sm';
    const labelText = 'text-text-muted';

    return (
        <section className="mt-4 rounded-xl border border-ink-border bg-ink-surface p-4">
            <h2 className="font-bold">Meus dados</h2>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>
                    <span className={labelText}>Nome</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
                </label>
                <label className={labelCls}>
                    <span className={labelText}>E-mail</span>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={inputCls}
                    />
                </label>
                <label className={labelCls}>
                    <span className={labelText}>Telefone</span>
                    <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(11) 99999-9999"
                        className={inputCls}
                    />
                </label>
            </div>

            <h3 className="mt-5 text-sm font-semibold">Trocar senha</h3>
            <p className="text-xs text-text-muted">
                Deixe em branco para manter a senha atual. Para trocar, informe a senha atual.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>
                    <span className={labelText}>Senha atual</span>
                    <input
                        type="password"
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className={inputCls}
                    />
                </label>
                <label className={labelCls}>
                    <span className={labelText}>Nova senha</span>
                    <input
                        type="password"
                        autoComplete="new-password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={inputCls}
                    />
                </label>
            </div>

            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

            <div className="mt-4 flex items-center gap-3">
                <button
                    onClick={() => save.mutate()}
                    disabled={save.isPending}
                    className={`flex items-center gap-2 rounded px-5 py-2.5 font-semibold text-on-solid transition disabled:opacity-50 ${save.isSuccess ? 'bg-success' : 'bg-accent'
                        }`}
                >
                    {save.isSuccess ? (
                        <>
                            <CheckIcon size={18} /> Salvo
                        </>
                    ) : (
                        'Salvar alterações'
                    )}
                </button>
                {message && <span className="text-sm text-success">{message}</span>}
            </div>
        </section>
    );
}