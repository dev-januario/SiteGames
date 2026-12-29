import type { LicenseType } from '@/contexts/CartContext';

type Props = {
    primaryAvailable: boolean;
    secondaryAvailable: boolean;
    value: LicenseType;
    onChange: (v: LicenseType) => void;
};

export function LicenseSelector({ primaryAvailable, secondaryAvailable, value, onChange }: Props) {
    return (
        <div className="flex gap-2">
            {primaryAvailable && (
                <button
                    type="button"
                    onClick={() => onChange('PRIMARY')}
                    className={`rounded border px-3 py-2 text-sm transition active:scale-95 ${value === 'PRIMARY' ? 'border-accent bg-accent/10 text-accent' : 'border-ink-border text-text-muted'
                        }`}
                >
                    Primária
                </button>
            )}
            {secondaryAvailable && (
                <button
                    type="button"
                    onClick={() => onChange('SECONDARY')}
                    className={`rounded border px-3 py-2 text-sm transition active:scale-95 ${value === 'SECONDARY' ? 'border-accent bg-accent/10 text-accent' : 'border-ink-border text-text-muted'
                        }`}
                >
                    Secundária
                </button>
            )}
        </div>
    );
}