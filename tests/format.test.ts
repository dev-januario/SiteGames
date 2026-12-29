import { describe, it, expect } from 'vitest';
import { formatBRL, pixPrice, installmentValue, reaisToCents, centsToReais, formatDateTimeBR } from '../src/lib/format';

describe('format', () => {
    it('formata BRL', () => {
        expect(formatBRL(8957)).toContain('89,57');
    });
    it('aplica desconto pix', () => {
        expect(pixPrice(10000, 5)).toBe(9500);
    });
    it('calcula parcela', () => {
        expect(installmentValue(8957, 17)).toBe(527);
    });
    it('converte reais para centavos', () => {
        expect(reaisToCents('89,57')).toBe(8957);
        expect(reaisToCents('1.234,56')).toBe(123456);
        expect(reaisToCents('349.90')).toBe(34990);
        expect(reaisToCents('')).toBe(0);
    });
    it('converte centavos para reais', () => {
        expect(centsToReais(8957)).toBe('89.57');
        expect(centsToReais(123456)).toBe('1234.56');
    });
    it('formata data/hora no fuso de Brasília', () => {
        // 18/10/2026 02:03:24 UTC == 17/10/2026 23:03:24 em Brasília (UTC-3).
        const out = formatDateTimeBR('2026-10-18 02:03:24');
        expect(out).toContain('17/10/2026');
        expect(out).toContain('23:03:24');
    });
});