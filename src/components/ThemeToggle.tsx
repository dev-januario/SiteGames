import { useColorMode } from '@/contexts/ColorModeContext';
import { MoonIcon, SunIcon } from './Icons';

/** Botão sol/lua que alterna o tema claro/escuro de todo o site. */
export function ThemeToggle() {
    const { mode, toggle } = useColorMode();
    const goingTo = mode === 'dark' ? 'claro' : 'escuro';
    return (
        <button
            type="button"
            onClick={toggle}
            className="flex h-9 w-9 items-center justify-center rounded-full text-text-muted transition hover:bg-ink-surface hover:text-text"
            aria-label={`Mudar para o tema ${goingTo}`}
            title={`Mudar para o tema ${goingTo}`}
        >
            {mode === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        </button>
    );
}