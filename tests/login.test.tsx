import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const navigate = vi.fn();
vi.mock('react-router-dom', () => ({
    useNavigate: () => navigate,
    useLocation: () => ({ state: null }),
}));

const login = vi.fn().mockResolvedValue(undefined);
const register = vi.fn().mockResolvedValue(undefined);
vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({ login, register }),
}));

import Login from '../src/pages/Login';

describe('Login', () => {
    beforeEach(() => {
        navigate.mockClear();
    });

    it('no login, aceita usuário sem "@" (admin_games_shop)', () => {
        render(<Login />);
        const input = screen.getByPlaceholderText(/e-mail ou usuário/i);
        // Não pode ser type="email", senão o navegador bloqueia valores sem @.
        expect(input).toHaveAttribute('type', 'text');
    });

    it('mostra o convite de cadastro com o link "aqui"', () => {
        render(<Login />);
        expect(screen.getByText(/ainda não possui uma conta/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^aqui$/i })).toBeInTheDocument();
    });

    it('ao clicar em "aqui", alterna para o cadastro', () => {
        render(<Login />);
        fireEvent.click(screen.getByRole('button', { name: /^aqui$/i }));
        expect(screen.getByText(/você já possui uma conta/i)).toBeInTheDocument();
    });

    it('depois de entrar, vai para a página inicial', async () => {
        render(<Login />);
        fireEvent.change(screen.getByPlaceholderText(/e-mail ou usuário/i), {
            target: { value: 'cliente@x.com' },
        });
        fireEvent.change(screen.getByPlaceholderText(/^senha$/i), {
            target: { value: 'senha123' },
        });
        fireEvent.click(screen.getByRole('button', { name: /^entrar$/i }));
        await waitFor(() => expect(navigate).toHaveBeenCalledWith('/', { replace: true }));
    });
});