import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('@tanstack/react-query', () => ({ useQuery: () => ({ data: {} }) }));

import { ColorModeProvider } from '../src/contexts/ColorModeContext';
import { ThemeToggle } from '../src/components/ThemeToggle';

function renderToggle() {
    return render(
        <ColorModeProvider>
            <ThemeToggle />
        </ColorModeProvider>,
    );
}

describe('tema claro/escuro', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.className = '';
    });

    it('começa no escuro e alterna para o claro', () => {
        renderToggle();
        expect(document.documentElement).toHaveClass('dark');
        fireEvent.click(screen.getByLabelText(/tema claro/i));
        expect(document.documentElement).not.toHaveClass('dark');
        expect(localStorage.getItem('sitegames_color_mode')).toBe('light');
    });

    it('lembra a escolha salva (claro)', () => {
        localStorage.setItem('sitegames_color_mode', 'light');
        renderToggle();
        expect(document.documentElement).not.toHaveClass('dark');
    });

    it('alterna de volta para o escuro', () => {
        localStorage.setItem('sitegames_color_mode', 'light');
        renderToggle();
        fireEvent.click(screen.getByLabelText(/tema escuro/i));
        expect(document.documentElement).toHaveClass('dark');
        expect(localStorage.getItem('sitegames_color_mode')).toBe('dark');
    });
});