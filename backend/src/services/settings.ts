import type { DB } from '../db/index.js';

export const DEFAULT_SETTINGS: Record<string, string> = {
    store_name: 'Minha Game Store',
    logo_url: '',
    color_black: '#0B0B0F',
    color_orange: '#FF6A00',
    color_blue: '#1E90FF',
    contact_phone: '',
    contact_email: '',
    footer_text: 'Sua loja de games em mídia digital.',
};

export function getSettings(db: DB): Record<string, string> {
    const rows = db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
    const out = { ...DEFAULT_SETTINGS };
    for (const r of rows) out[r.key] = r.value;
    return out;
}

export function updateSettings(db: DB, patch: Record<string, string>) {
    const stmt = db.prepare(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    );
    const tx = db.transaction((entries: [string, string][]) => {
        for (const [k, v] of entries) stmt.run(k, v);
    });
    tx(Object.entries(patch));
    return getSettings(db);
}