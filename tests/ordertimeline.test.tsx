import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OrderTimeline } from '../src/components/OrderTimeline';

describe('OrderTimeline', () => {
    it('bloqueia o código quando não concluído', () => {
        render(<OrderTimeline status="AWAITING_PAYMENT" />);
        expect(screen.getByText(/disponível após a confirmação/i)).toBeInTheDocument();
    });
    it('libera o código quando concluído', () => {
        render(<OrderTimeline status="PAYMENT_COMPLETED" />);
        expect(screen.getByText(/liberado/i)).toBeInTheDocument();
    });
});