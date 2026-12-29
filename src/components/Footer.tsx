import { useSettings } from '@/contexts/ThemeContext';

export function Footer() {
    const s = useSettings();
    return (
        <footer className="mt-12 border-t border-ink-border bg-ink-surface">
            <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm md:grid-cols-3">
                <div>
                    <h4 className="font-bold text-brand">{s.store_name ?? 'Game Store'}</h4>
                    <p className="text-text-muted">{s.footer_text ?? 'Sua loja de games em mídia digital.'}</p>
                </div>
                <div className="text-text-muted">
                    <h4 className="font-semibold text-text">Atendimento</h4>
                    <p>{s.contact_phone || '—'}</p>
                    <p>{s.contact_email || '—'}</p>
                </div>
                <div className="text-text-muted">
                    <h4 className="font-semibold text-text">Pagamento</h4>
                    <p>Pix · Cartão de crédito/débito</p>
                </div>
            </div>
            <div className="border-t border-ink-border py-3 text-center text-xs text-text-muted">
                © {new Date().getFullYear()} {s.store_name ?? 'Game Store'}
            </div>
        </footer>
    );
}