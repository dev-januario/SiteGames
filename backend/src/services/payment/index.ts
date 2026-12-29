import { config } from '../../config.js';
import type { PaymentProvider } from './provider.js';
import { MockProvider } from './mock.js';

const registry: Record<string, () => PaymentProvider> = {
    mock: () => new MockProvider(),
};

export function getPaymentProvider(): PaymentProvider {
    const factory = registry[config.paymentProvider];
    if (!factory) throw new Error(`Provider de pagamento desconhecido: ${config.paymentProvider}`);
    return factory();
}

export * from './provider.js';