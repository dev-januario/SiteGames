import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const PRODUCT = {
    id: 7,
    title: 'Jogo X',
    slug: 'jogo-x',
    description: 'desc',
    coverImage: '/x.png',
    gallery: [],
    videoUrl: null,
    availability: 'Imediata',
    priceFromCents: 10000,
    priceToCents: 5000,
    pixDiscountPercent: 0,
    installments: 1,
    primaryAvailable: true,
    secondaryAvailable: false,
};

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: PRODUCT, isLoading: false }),
}));

// Usuário logado (controlável) para testar a regra de visitante.
const auth = { user: { id: 1, name: 'Ana', role: 'CUSTOMER' } as any };
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: auth.user }) }));

import { CartProvider, useCart } from '../src/contexts/CartContext';
import { CartFlyProvider } from '../src/contexts/CartFlyContext';
import Product from '../src/pages/Product';

function Probe() {
    const { count } = useCart();
    return <span data-testid="count">{count}</span>;
}

function renderProduct() {
    return render(
        <MemoryRouter initialEntries={['/produto/jogo-x']}>
            <CartProvider>
                <CartFlyProvider>
                    <Probe />
                    <Routes>
                        <Route path="/produto/:slug" element={<Product />} />
                        <Route path="/login" element={<div>TELA LOGIN</div>} />
                    </Routes>
                </CartFlyProvider>
            </CartProvider>
        </MemoryRouter>,
    );
}

describe('Página do produto', () => {
    beforeEach(() => {
        localStorage.clear();
        auth.user = { id: 1, name: 'Ana', role: 'CUSTOMER' };
    });

    it('o botão "Comprar" é verde e adiciona ao carrinho', () => {
        renderProduct();
        const buy = screen.getByRole('button', { name: /comprar/i });
        expect(buy).toHaveClass('bg-success');
        fireEvent.click(buy);
        expect(screen.getByTestId('count')).toHaveTextContent('1');
    });

    it('depois de adicionar, aparece um botão "Remover" que tira o item', () => {
        renderProduct();
        fireEvent.click(screen.getByRole('button', { name: /comprar/i }));

        const remove = screen.getByRole('button', { name: /remover/i });
        fireEvent.click(remove);

        expect(screen.getByTestId('count')).toHaveTextContent('0');
        expect(screen.queryByRole('button', { name: /remover/i })).toBeNull();
        // Volta a poder comprar
        expect(screen.getByRole('button', { name: /comprar/i })).toBeInTheDocument();
    });

    it('não deixa adicionar a mesma licença duas vezes e avisa o motivo', () => {
        renderProduct();
        fireEvent.click(screen.getByRole('button', { name: /comprar/i }));

        // O botão vira "No carrinho" (desabilitado) e mostra o aviso.
        expect(screen.getByRole('button', { name: /no carrinho/i })).toBeDisabled();
        expect(screen.getByText(/uma licença por jogo por vez/i)).toBeInTheDocument();
        expect(screen.getByTestId('count')).toHaveTextContent('1');
    });

    it('visitante (sem login) não adiciona ao carrinho: é levado ao login', () => {
        auth.user = null;
        renderProduct();
        fireEvent.click(screen.getByRole('button', { name: /comprar/i }));
        expect(screen.getByTestId('count')).toHaveTextContent('0');
        expect(screen.getByText('TELA LOGIN')).toBeInTheDocument();
    });
});