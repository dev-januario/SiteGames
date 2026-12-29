export function formatBRL(cents: number): string {
    return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Converte o carimbo de tempo do backend numa Date.
 * O SQLite guarda em UTC no formato "YYYY-MM-DD HH:MM:SS" (sem o "Z"), então
 * tratamos esse caso como UTC. Se já vier com fuso (ISO com Z ou ±hh:mm), usa direto.
 */
function parseBackendDate(value: string): Date {
    if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(value)) return new Date(value);
    return new Date(value.replace(' ', 'T') + 'Z');
}

/** Data e hora no fuso de Brasília (ex.: "17/10/2026 23:03:24"). */
export function formatDateTimeBR(value: string): string {
    return parseBackendDate(value).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

export function pixPrice(cents: number, discountPercent = 0): number {
    return Math.round(cents * (1 - discountPercent / 100));
}

export function installmentValue(cents: number, installments: number): number {
    return Math.round(cents / Math.max(1, installments));
}

export function discountPercent(fromCents: number, toCents: number): number {
    if (fromCents <= 0 || toCents >= fromCents) return 0;
    return Math.round((1 - toCents / fromCents) * 100);
}

/**
 * Converte um valor digitado em reais (ex.: "1.234,56" ou "89.57") para
 * centavos (inteiro). Aceita ponto ou vírgula como separador decimal.
 */
export function reaisToCents(value: string): number {
    if (!value) return 0;
    const cleaned = value.trim().replace(/[^\d.,-]/g, '');
    if (!cleaned) return 0;
    // Se houver vírgula, ela é o separador decimal; o ponto é de milhar.
    const normalized = cleaned.includes(',')
        ? cleaned.replace(/\./g, '').replace(',', '.')
        : cleaned;
    const num = Number(normalized);
    return Number.isFinite(num) ? Math.round(num * 100) : 0;
}

/** Converte centavos (inteiro) para uma string em reais editável (ex.: "89.57"). */
export function centsToReais(cents: number): string {
    return (cents / 100).toFixed(2);
}