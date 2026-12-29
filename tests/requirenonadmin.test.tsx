import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const auth = { user: null as any, loading: false };

vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({ user: auth.user, loading: auth.loading }),
}));

import { RequireNonAdmin } from '../src/components/RequireNonAdmin';

function renderAt(path: string) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route element={<RequireNonAdmin />}>
                    <Route path="/" element={<div>LOJA</div>} />
                    <Route path="/carrinho" element={<div>CARRINHO</div>} />
                </Route>
                <Route path="/admin" element={<div>PAINEL ADMIN</div>} />
            </Routes>
        </MemoryRouter>,
    );
}

describe('RequireNonAdmin (área da loja)', () => {
    it('cliente vê a loja', () => {
        auth.user = { id: 1, role: 'CUSTOMER' };
        renderAt('/');
        expect(screen.getByText('LOJA')).toBeInTheDocument();
    });

    it('visitante (sem login) também navega na loja', () => {
        auth.user = null;
        renderAt('/');
        expect(screen.getByText('LOJA')).toBeInTheDocument();
    });

    it('administrador é mandado para o painel /admin', () => {
        auth.user = { id: 9, role: 'ADMIN' };
        renderAt('/carrinho');
        expect(screen.getByText('PAINEL ADMIN')).toBeInTheDocument();
    });
});