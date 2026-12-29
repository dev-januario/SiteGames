import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { BoxIcon, LogoutIcon, ReceiptIcon, SettingsIcon, StoreIcon, TagIcon } from '@/components/Icons';

type Card = { to: string; label: string; description: string; Icon: typeof BoxIcon };

const CARDS: Card[] = [
    { to: '/admin/produtos', label: 'Produtos', description: 'Cadastre e edite os jogos', Icon: BoxIcon },
    { to: '/admin/categorias', label: 'Categorias', description: 'Organize o catálogo', Icon: TagIcon },
    { to: '/admin/pedidos', label: 'Pedidos', description: 'Acompanhe e libere códigos', Icon: ReceiptIcon },
    { to: '/admin/configuracoes', label: 'Configurações', description: 'Identidade e acesso', Icon: SettingsIcon },
];

export default function Dashboard() {
    const { user, logout } = useAuth();

    return (
        <div className="mx-auto max-w-4xl px-4 py-8">
            <section className="rounded-xl border border-ink-border bg-gradient-to-r from-ink-surface to-ink p-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
                    <StoreIcon size={14} /> Painel administrativo
                </span>
                <h1 className="mt-3 text-2xl font-extrabold">Você está logado como administrador</h1>
                <p className="mt-1 text-text-muted">
                    <span className="font-semibold text-text">{user?.name}</span> · {user?.email}
                </p>
                <p className="mt-2 max-w-xl text-sm text-text-muted">
                    Enquanto você estiver logado como administrador, a loja fica em modo de gestão.
                </p>
            </section>

            <h2 className="mt-8 text-lg font-bold">Gerenciar a loja</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                {CARDS.map(({ to, label, description, Icon }) => (
                    <Link
                        key={to}
                        to={to}
                        className="group flex flex-col gap-2 rounded-lg border border-ink-border bg-ink-surface p-4 transition hover:border-accent"
                    >
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent transition group-hover:bg-accent/25">
                            <Icon size={22} />
                        </span>
                        <span className="font-semibold">{label}</span>
                        <span className="text-xs text-text-muted">{description}</span>
                    </Link>
                ))}
            </div>

            <h2 className="mt-8 text-lg font-bold">Navegar pela loja</h2>
            <p className="mt-1 text-sm text-text-muted">
                Como administrador, a loja fica em modo de gestão. Para navegar e comprar como cliente,
                saia da conta de administrador e entre com outro usuário.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
                <button
                    onClick={logout}
                    className="inline-flex items-center gap-2 rounded bg-accent px-5 py-2.5 font-semibold text-on-solid"
                >
                    <LogoutIcon size={18} /> Sair da conta
                </button>
            </div>
        </div>
    );
}