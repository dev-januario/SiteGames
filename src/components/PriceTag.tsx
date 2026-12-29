import { formatBRL, pixPrice, installmentValue, discountPercent } from '@/lib/format';

type Props = {
    fromCents: number;
    toCents: number;
    pixPercent?: number;
    installments?: number;
};

export function PriceTag({ fromCents, toCents, pixPercent = 0, installments = 1 }: Props) {
    const pix = pixPrice(toCents, pixPercent);
    const discount = discountPercent(fromCents, toCents);
    return (
        <div className="flex flex-col gap-0.5">
            {discount > 0 && (
                <span className="text-xs text-text-muted line-through">{formatBRL(fromCents)}</span>
            )}
            <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-brand">{formatBRL(toCents)}</span>
                {discount > 0 && (
                    <span className="rounded bg-brand px-1.5 py-0.5 text-xs font-bold text-on-solid">
                        -{discount}%
                    </span>
                )}
            </div>
            {pixPercent > 0 && (
                <span className="text-xs text-text-muted">{formatBRL(pix)} no Pix</span>
            )}
            {installments > 1 && (
                <span className="text-xs text-text-muted">
                    {installments}x de {formatBRL(installmentValue(toCents, installments))}
                </span>
            )}
        </div>
    );
}