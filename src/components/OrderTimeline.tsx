import { CheckIcon, LockIcon, UnlockIcon } from './Icons';

const STEPS = [
    { status: 'AWAITING_PAYMENT', label: 'Aguardando pagamento' },
    { status: 'UNDER_REVIEW', label: 'Em análise' },
    { status: 'PAYMENT_CONFIRMED', label: 'Pagamento confirmado' },
    { status: 'PAYMENT_COMPLETED', label: 'Pagamento concluído' },
] as const;

export function OrderTimeline({ status }: { status: string }) {
    const terminal = status === 'CANCELED' || status === 'REFUNDED';
    const currentIndex = STEPS.findIndex((s) => s.status === status);

    return (
        <ol className="mt-4 space-y-3">
            {STEPS.map((step, i) => {
                const done = !terminal && currentIndex >= i;
                const isLast = i === STEPS.length - 1;
                const locked = isLast && status !== 'PAYMENT_COMPLETED';
                return (
                    <li key={step.status} className="flex items-start gap-3">
                        <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? 'bg-success text-on-solid' : 'bg-ink-border text-text-muted'
                                }`}
                        >
                            {done ? <CheckIcon size={14} /> : i + 1}
                        </span>
                        <div>
                            <p className={done ? 'font-semibold' : 'text-text-muted'}>{step.label}</p>
                            {isLast && locked && (
                                <p className="flex items-center gap-1 text-xs text-text-muted">
                                    <LockIcon size={12} />
                                    Código disponível após a confirmação do pagamento
                                </p>
                            )}
                            {isLast && !locked && (
                                <p className="flex items-center gap-1 text-xs text-success">
                                    <UnlockIcon size={12} />
                                    Código de ativação liberado
                                </p>
                            )}
                        </div>
                    </li>
                );
            })}
            {terminal && (
                <li className="text-sm text-red-400">
                    Pedido {status === 'CANCELED' ? 'cancelado' : 'reembolsado'}.
                </li>
            )}
        </ol>
    );
}