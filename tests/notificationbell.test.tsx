import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const markRead = vi.fn();
vi.mock('@/contexts/NotificationContext', () => ({
    useNotifications: () => ({
        items: [
            {
                id: 1,
                type: 'ORDER_STATUS',
                title: 'Pedido recebido',
                message: 'Recebemos seu pedido!',
                read_at: null,
                order_id: 3,
                created_at: '2026-10-18 02:03:24',
            },
        ],
        unread: 1,
        markRead,
    }),
}));

import { NotificationBell } from '../src/components/NotificationBell';

describe('NotificationBell', () => {
    it('clicar numa notificação leva para o histórico de pedidos', () => {
        render(
            <MemoryRouter initialEntries={['/']}>
                <Routes>
                    <Route path="/" element={<NotificationBell />} />
                    <Route path="/conta" element={<div>HISTORICO</div>} />
                </Routes>
            </MemoryRouter>,
        );

        fireEvent.click(screen.getByLabelText('Notificações')); // abre
        fireEvent.click(screen.getByText('Pedido recebido')); // clica no item

        expect(markRead).toHaveBeenCalledWith(1);
        expect(screen.getByText('HISTORICO')).toBeInTheDocument();
    });
});