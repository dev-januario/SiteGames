import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useSettings } from '@/contexts/ThemeContext';
import { NotificationBell } from './NotificationBell';
import { ThemeToggle } from './ThemeToggle';
import { CartIcon, LogoutIcon, MenuIcon, UserIcon } from './Icons';
import logoImage from '@/assets/game-store-logo.png';

type Category = { id: number; name: string; slug: string };

export function Header() {
    const { user, logout } = useAuth();
    const { count } = useCart();
    const settings = useSettings();
    const [menuOpen, setMenuOpen] = useState(false);
    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: () => api.get<Category[]>('/categories'),
    });

    const storeName = settings.store_name ?? 'Game Store';
    const logoUrl = settings.logo_url?.trim() || logoImage;
    const isAdmin = user?.role === 'ADMIN';

    return (
        <header className="sticky top-0 z-40 border-b border-ink-border bg-ink/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-3">
                {!isAdmin && (
                    <button
                        className="text-text-muted md:hidden"
                        aria-label="Abrir menu"
                        onClick={() => setMenuOpen((o) => !o)}
                    >
                        <MenuIcon size={22} />
                    </button>
                )}

                {/* Logo + nome da loja */}
                <Link
                    to={isAdmin ? '/admin' : '/'}
                    className="flex min-w-0 items-center gap-2.5 text-lg font-extrabold text-brand"
                >
                    <img src={logoUrl} alt="" className="h-8 w-8 shrink-0 rounded object-contain" />
                    <span className="min-w-0 truncate">{storeName}</span>
                </Link>

                {/* Menu de navegação — escondido para o administrador. */}
                {!isAdmin && (
                    <nav className="ml-2 hidden flex-1 items-center gap-6 md:flex lg:ml-6">
                        <HeaderNavLink to="/" label="Home" end />
                        {categories.map((c) => (
                            <HeaderNavLink key={c.slug} to={`/categoria/${c.slug}`} label={c.name} />
                        ))}
                    </nav>
                )}

                {/* Ações. Para o administrador, o header fica limpo: só tema + sair. */}
                <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
                    <ThemeToggle />

                    {isAdmin ? (
                        <button
                            onClick={logout}
                            className="flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-text-muted transition hover:bg-ink-surface hover:text-text"
                            aria-label="Sair"
                        >
                            <LogoutIcon size={18} />
                            <span className="hidden sm:inline">Sair</span>
                        </button>
                    ) : (
                        <>
                            {user && <NotificationBell />}
                            {user && (
                                <Link
                                    to="/carrinho"
                                    id="cart-icon-target"
                                    className="relative flex h-9 w-9 items-center justify-center rounded-full text-text-muted transition hover:bg-ink-surface hover:text-text active:scale-90"
                                    aria-label="Carrinho"
                                >
                                    <CartIcon size={20} />
                                    {count > 0 && (
                                        <span
                                            key={count}
                                            className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-on-solid"
                                            style={{ animation: 'badge-pop 0.3s ease-out' }}
                                        >
                                            {count}
                                        </span>
                                    )}
                                </Link>
                            )}

                            {user ? (
                                <UserMenu name={user.name} onLogout={logout} />
                            ) : (
                                <Link
                                    to="/login"
                                    className="flex h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-on-solid transition hover:brightness-110"
                                >
                                    <UserIcon size={18} />
                                    Entrar
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </div>

            {!isAdmin && menuOpen && (
                <nav className="border-t border-ink-border px-4 py-2 md:hidden">
                    <MobileNavLink to="/" label="Home" end onClick={() => setMenuOpen(false)} />
                    {categories.map((c) => (
                        <MobileNavLink
                            key={c.slug}
                            to={`/categoria/${c.slug}`}
                            label={c.name}
                            onClick={() => setMenuOpen(false)}
                        />
                    ))}
                </nav>
            )}
        </header>
    );
}

/** Link de navegação do topo, com "grifo" laranja animado na página atual. */
function HeaderNavLink({ to, label, end }: { to: string; label: string; end?: boolean }) {
    return (
        <NavLink to={to} end={end} className="group relative py-1 text-sm font-medium">
            {({ isActive }) => (
                <>
                    <span
                        className={`transition-colors duration-200 ${isActive ? 'text-brand' : 'text-text-muted group-hover:text-text'
                            }`}
                    >
                        {label}
                    </span>
                    <span
                        aria-hidden="true"
                        className={`absolute -bottom-0.5 left-0 h-0.5 rounded-full bg-brand transition-all duration-300 ease-out ${isActive ? 'w-full' : 'w-0 group-hover:w-full'
                            }`}
                    />
                </>
            )}
        </NavLink>
    );
}

/** Link de navegação do menu mobile. */
function MobileNavLink({
    to,
    label,
    end,
    onClick,
}: {
    to: string;
    label: string;
    end?: boolean;
    onClick: () => void;
}) {
    return (
        <NavLink
            to={to}
            end={end}
            onClick={onClick}
            className={({ isActive }) =>
                `block rounded px-2 py-2.5 text-sm transition-colors ${isActive ? 'bg-brand/10 font-semibold text-brand' : 'text-text-muted hover:text-text'
                }`
            }
        >
            {label}
        </NavLink>
    );
}

/** Avatar do usuário com menu suspenso (Minha conta / Sair). */
function UserMenu({ name, onLogout }: { name: string; onLogout: () => void }) {
    const [open, setOpen] = useState(false);
    const initial = name.trim().charAt(0).toUpperCase() || 'U';

    return (
        <div className="relative">
            <button
                type="button"
                aria-label={`Conta de ${name}`}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
                className="flex h-9 items-center gap-1.5 rounded-full px-1.5 text-sm text-text-muted transition hover:bg-ink-surface hover:text-text sm:px-3"
            >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-xs font-bold text-accent">
                    {initial}
                </span>
                <span className="hidden sm:inline">{name}</span>
            </button>

            {open && (
                <>
                    <button
                        aria-label="Fechar menu"
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() => setOpen(false)}
                    />
                    <div
                        role="menu"
                        style={{ animation: 'menu-in 0.15s ease-out' }}
                        className="absolute right-0 z-50 mt-2 w-48 overflow-hidden rounded-lg border border-ink-border bg-ink-surface py-1 shadow-xl"
                    >
                        <Link
                            role="menuitem"
                            to="/conta"
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2 px-4 py-2.5 text-sm transition hover:bg-ink"
                        >
                            <UserIcon size={16} /> Minha conta
                        </Link>
                        <button
                            role="menuitem"
                            onClick={() => {
                                setOpen(false);
                                onLogout();
                            }}
                            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-400 transition hover:bg-ink"
                        >
                            <LogoutIcon size={16} /> Sair
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}