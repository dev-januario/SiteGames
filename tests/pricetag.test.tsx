import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PriceTag } from '../src/components/PriceTag';

describe('PriceTag', () => {
    it('mostra preço de/por, desconto e parcela', () => {
        render(<PriceTag fromCents={34990} toCents={8957} pixPercent={0} installments={17} />);
        expect(screen.getByText(/349,90/)).toBeInTheDocument();
        expect(screen.getAllByText(/89,57/).length).toBeGreaterThanOrEqual(1);
        expect(screen.getByText(/17x/)).toBeInTheDocument();
    });
});