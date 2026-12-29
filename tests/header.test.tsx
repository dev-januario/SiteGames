import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Controlamos o usuário logado por este objeto mutável.
const auth = { user: null as any, logout: vi.fn() };

vi.mock('@tanstack/react-query', () => ({ useQuery: () => ({ data: [] }) }));
vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({ user: auth.user, logout: auth.logout }),
}));
vi.mock('@/contexts/CartContext', () => ({ useCart: () => ({ count: 0 }) }));
vi.mock('@/contexts/ThemeContext', () => ({ useSettings: () => ({ store_name: 'Loja Teste' }) }));
vi.mock('@/contexts/ColorModeContext', () => ({
    useColorMode: () => ({ mode: 'dark', toggle: () => { } }),
}));
vi.mock('@/contexts/NotificationContext', () => ({
    useNotifications: () => ({ items: [], unread: 0, markRead: () => { } }),
}));

import { Header } from '../src/components/Header';

function renderHeader() {
    return render(
        <MemoryRouter>
            <Header />
        </MemoryRouter>,
    );
}

describe('Header', () => {
    beforeEach(() => {
        auth.user = null;
    });

    it('deslogado: NÃO mostra sino nem carrinho, mas mostra Entrar', () => {
        renderHeader();
        expect(screen.queryByLabelText('Notificações')).toBeNull();
        expect(screen.queryByLabelText('Carrinho')).toBeNull();
        expect(screen.getByText('Entrar')).toBeInTheDocument();
    });

    it('logado: mostra sino e carrinho', () => {
        auth.user = { id: 1, name: 'Ana', email: 'a@x.com', phone: '', role: 'CUSTOMER' };
        renderHeader();
        expect(screen.getByLabelText('Notificações')).toBeInTheDocument();
        expect(screen.getByLabelText('Carrinho')).toBeInTheDocument();
    });

    it('cliente: também mostra o botão de tema', () => {
        auth.user = { id: 1, name: 'Ana', email: 'a@x.com', phone: '', role: 'CUSTOMER' };
        renderHeader();
        expect(screen.getByLabelText(/tema/i)).toBeInTheDocument();
    });

    it('admin: header limpo — sem sino, carrinho, conta ou link Admin; mostra Sair e o tema', () => {
        auth.user = { id: 9, name: 'Chefe', email: 'a@x.com', phone: '', role: 'ADMIN' };
        renderHeader();
        expect(screen.queryByLabelText('Notificações')).toBeNull();
        expect(screen.queryByLabelText('Carrinho')).toBeNull();
        expect(screen.queryByLabelText('Painel administrativo')).toBeNull();
        expect(screen.queryByText('Chefe')).toBeNull();
        expect(screen.getByLabelText('Sair')).toBeInTheDocument();
        expect(screen.getByLabelText(/tema/i)).toBeInTheDocument();
    });

    it('cliente: clicar no nome abre o menu com "Minha conta" e "Sair"', () => {
        auth.user = { id: 1, name: 'Ana', email: 'a@x.com', phone: '', role: 'CUSTOMER' };
        renderHeader();
        // O menu começa fechado.
        expect(screen.queryByRole('menu')).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: /conta de ana/i }));
        expect(screen.getByRole('menu')).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: /minha conta/i })).toBeInTheDocument();
        fireEvent.click(screen.getByRole('menuitem', { name: /^sair$/i }));
        expect(auth.logout).toHaveBeenCalled();
    });
});