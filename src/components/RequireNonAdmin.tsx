import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Protege a área da loja contra o administrador: enquanto estiver logado como
 * ADMIN, qualquer página da loja redireciona para o painel `/admin`.
 * Visitantes (sem login) e clientes navegam normalmente.
 */
export function RequireNonAdmin() {
    const { user, loading } = useAuth();
    if (loading) return <div className="p-8 text-text-muted">Carregando…</div>;
    if (user?.role === 'ADMIN') return <Navigate to="/admin" replace />;
    return <Outlet />;
}