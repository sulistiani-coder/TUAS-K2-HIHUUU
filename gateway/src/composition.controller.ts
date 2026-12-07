import { Controller, Get, Headers, HttpException, Param } from '@nestjs/common';
import { MENU_URL, ULASAN_URL } from './services';

@Controller()
export class CompositionController {
  @Get(['v1/menu/:id/lengkap', 'v2/menu/:id/lengkap'])
  async lengkap(@Param('id') id: string, @Headers('authorization') auth?: string) {
    const headers: Record<string, string> = auth ? { authorization: auth } : {};

    // 1) Ambil menu (wajib berhasil)
    let menuRes: Response;
    try {
      menuRes = await fetch(`${MENU_URL()}/v1/menu/${id}`, { headers });
    } catch {
      throw new HttpException({ message: 'service-menu tidak bisa dihubungi' }, 502);
    }
    if (!menuRes.ok) {
      throw new HttpException(await menuRes.json().catch(() => ({})), menuRes.status);
    }
    const menu = await menuRes.json();

    // 2) Ambil ulasan (kalau service-ulasan mati, menu tetap tampil)
    let ulasan: any[] = [];
    let ulasanTersedia = true;
    try {
      const r = await fetch(`${ULASAN_URL()}/v1/ulasan?menuId=${id}`, { headers });
      if (r.ok) ulasan = await r.json();
      else ulasanTersedia = false;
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