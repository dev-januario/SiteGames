import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const logout = vi.fn();
vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({
        user: { id: 9, name: 'Chefe', email: 'chefe@loja.com', role: 'ADMIN' },
        logout,
    }),
}));

import Dashboard from '../src/pages/admin/Dashboard';

function renderDashboard() {
    return render(
        <MemoryRouter>
            <Dashboard />
        </MemoryRouter>,
    );
}

describe('Painel /admin (casa do administrador)', () => {
    it('mostra a saudação de administrador e o nome', () => {
        renderDashboard();
        expect(screen.getByText(/você está logado como administrador/i)).toBeInTheDocument();
        expect(screen.getByText('Chefe')).toBeInTheDocument();
    });

    it('oferece os 4 cards: Produtos, Categorias, Pedidos e Configurações', () => {
        renderDashboard();
        for (const label of ['Produtos', 'Categorias', 'Pedidos', 'Configurações']) {
            expect(screen.getByRole('link', { name: new RegExp(label, 'i') })).toBeInTheDocument();
        }
    });

    it('explica que é preciso sair da conta para navegar na loja', () => {
        renderDashboard();
        expect(screen.getByText(/saia da conta/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sair da conta/i })).toBeInTheDocument();
    });

    it('tem botão de sair que encerra a sessão', () => {
        renderDashboard();
        fireEvent.click(screen.getByRole('button', { name: /sair da conta/i }));
        expect(logout).toHaveBeenCalled();
    });
});