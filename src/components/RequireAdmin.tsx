import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function RequireAdmin() {
    const { user, loading } = useAuth();
    if (loading) return <div className="p-8 text-text-muted">Carregando…</div>;
    if (!user || user.role !== 'ADMIN') return <Navigate to="/" replace />;
    return <Outlet />;
}