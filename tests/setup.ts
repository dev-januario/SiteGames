import '@testing-library/jest-dom';

// Node 26 traz um `localStorage` nativo (experimental) que conflita com o do
// jsdom. Garantimos um mock em memória estável para os testes.
class MemoryStorage {
    private store = new Map<string, string>();
    get length() {
        return this.store.size;
    }
    clear() {
        this.store.clear();
    }
    getItem(key: string) {
        return this.store.has(key) ? this.store.get(key)! : null;
    }
    key(index: number) {
        return Array.from(this.store.keys())[index] ?? null;
    }
    removeItem(key: string) {
        this.store.delete(key);
    }
    setItem(key: string, value: string) {
        this.store.set(key, String(value));
    }
}

Object.defineProperty(window, 'localStorage', {
    value: new MemoryStorage(),
    writable: true,
});

// jsdom não implementa matchMedia
if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
        ({
            matches: false,
            media: query,
            onchange: null,
            addListener: () => { },
            removeListener: () => { },
            addEventListener: () => { },
            removeEventListener: () => { },
            dispatchEvent: () => false,
        }) as any;
}