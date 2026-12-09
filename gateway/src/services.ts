// Alamat tiap service (dibaca saat request, setelah .env ter-load)
export const AUTH_URL = () => process.env.AUTH_URL ?? 'http://localhost:3004';
export const MENU_URL = () => process.env.MENU_URL ?? 'http://localhost:3001';
export const PESANAN_URL = () => process.env.PESANAN_URL ?? 'http://localhost:3002';
export const ULASAN_URL = () => process.env.ULASAN_URL ?? 'http://localhost:3003';