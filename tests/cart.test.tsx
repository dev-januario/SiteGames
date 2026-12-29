import { describe, it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { CartProvider, useCart } from '../src/contexts/CartContext';

function Probe() {
    const { count, totalCents, add } = useCart();
    return (
        <div>
            <span data-testid="count">{count}</span>
            <span data-testid="total">{totalCents}</span>
            <button
                onClick={() =>
                    add({
                        productId: 1,
                        title: 'A',
                        slug: 'a',
                        coverImage: '',
                        licenseType: 'PRIMARY',
                        unitPriceCents: 1000,
                    })
                }
            >
                add
            </button>
        </div>
    );
}

describe('CartContext', () => {
    it('adiciona item e soma total', async () => {
        render(
            <CartProvider>
                <Probe />
            </CartProvider>,
        );
        expect(screen.getByTestId('count')).toHaveTextContent('0');
        await act(async () => {
            screen.getByText('add').click();
        });
        expect(screen.getByTestId('count')).toHaveTextContent('1');
        expect(screen.getByTestId('total')).toHaveTextContent('1000');
    });
});