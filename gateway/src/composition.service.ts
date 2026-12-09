import { Injectable } from '@nestjs/common';
import { call } from './http';
import { MENU_URL, ULASAN_URL } from './services';

// Logika komposisi: dipakai oleh REST dan GraphQL
@Injectable()
export class CompositionService {
  async menuLengkap(id: string | number, headers: Record<string, string>) {
    // 1) Menu (wajib berhasil, error diteruskan)
    const menu = await call(MENU_URL(), `/v1/menu/${id}`, { headers });

    // 2) Ulasan (kalau service-ulasan mati, menu tetap tampil)
    let ulasan: any[] = [];
    let ulasanTersedia = true;
    try {
      const r = await call(ULASAN_URL(), `/v1/ulasan?menuId=${id}`, { headers });
      ulasan = Array.isArray(r) ? r : [];
    } catch {
      ulasanTersedia = false;
    }

    // 3) Gabungkan
    const jumlahUlasan = ulasan.length;
    const rataRataRating = jumlahUlasan
      ? Number((ulasan.reduce((s, u) => s + Number(u.rating), 0) / jumlahUlasan).toFixed(1))
      : null;

    return { ...menu, rataRataRating, jumlahUlasan, ulasan, ulasanTersedia };
  }
}