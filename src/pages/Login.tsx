import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { GamepadIcon } from '@/components/Icons';

export default function Login() {
    const { login, register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
    const [error, setError] = useState('');

    const isLogin = mode === 'login';

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        try {
            if (isLogin) await login(form.email, form.password);
            else await register(form.name, form.email, form.phone, form.password);
            // Depois de entrar, vai para a página inicial (ou para onde o
            // usuário tentou ir, se veio de uma página protegida).
            navigate((location.state as any)?.from ?? '/', { replace: true });
        } catch (e: any) {
            setError(e.message);
        }
    }

    const inputCls =
        'w-full rounded-lg border border-ink-border bg-ink px-3 py-2.5 text-sm outline-none transition placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent/30';
    const labelCls = 'grid gap-1.5 text-sm';

    return (
        <div className="flex min-h-[calc(100vh-9rem)] items-center justify-center px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-ink-border bg-ink-surface p-6 shadow-xl sm:p-8">
                <div className="mb-6 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                        <GamepadIcon size={26} />
                    </span>
                    <h1 className="mt-3 text-xl font-extrabold">
                        {isLogin ? 'Entrar na sua conta' : 'Criar sua conta'}
                    </h1>
                    <p className="mt-1 text-sm text-text-muted">
                        {isLogin
                            ? 'Acesse para comprar e acompanhar seus pedidos.'
                            : 'Leva menos de um minuto para começar.'}
                    </p>
                </div>

                <form onSubmit={submit} className="grid gap-4">
                    {!isLogin && (
                        <label className={labelCls}>
                            <span className="text-text-muted">Nome</span>
                            <input
                                placeholder="Seu nome completo"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className={inputCls}
                            />
                        </label>
                    )}
                    <label className={labelCls}>
                        <span className="text-text-muted">{isLogin ? 'E-mail ou usuário' : 'E-mail'}</span>
                        <input
                            type={isLogin ? 'text' : 'email'}
                            autoComplete={isLogin ? 'username' : 'email'}
                            placeholder={isLogin ? 'E-mail ou usuário' : 'voce@email.com'}
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className={inputCls}
                        />
                    </label>
                    {!isLogin && (
                        <label className={labelCls}>
                            <span className="text-text-muted">Telefone (DDD + número)</span>
                            <input
                                type="tel"
                                placeholder="(11) 99999-9999"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                className={inputCls}
                            />
                        </label>
                    )}
                    <label className={labelCls}>
                        <span className="text-text-muted">Senha</span>
                        <input
                            type="password"
                            autoComplete={isLogin ? 'current-password' : 'new-password'}
                            placeholder="Senha"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className={inputCls}
                        />
                    </label>

                    {error && <p className="text-sm text-red-400">{error}</p>}

                    <button className="mt-1 w-full rounded-lg bg-accent px-6 py-3 font-bold text-on-solid transition hover:brightness-110 active:scale-[0.98]">
                        {isLogin ? 'Entrar' : 'Cadastrar'}
                    </button>
                </form>

                <p className="mt-5 text-center text-sm text-text-muted">
                    {isLogin ? 'Ainda não possui uma conta? Faça seu cadastro ' : 'Você já possui uma conta? Entre '}
                    <button
                        type="button"
                        onClick={() => setMode(isLogin ? 'register' : 'login')}
                        className="font-semibold text-accent transition hover:underline"
                    >
                        aqui
                    </button>
                </p>
            </div>
        </div>
    );
}