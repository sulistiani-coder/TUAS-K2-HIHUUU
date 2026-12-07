# KulinerKu — Pesan Makanan Lokal

Tugas UAS: 3 microservice + 1 API Gateway.

| Folder | Port | Isi | Penanggung jawab |
|---|---|---|---|
| `service-menu` | 3001 | menu & harga | Nasya |
| `service-pesanan` | 3002 | status pesanan | Nata |
| `service-ulasan` | 3003 | rating | Indah |
| `gateway` | 3000 | API Gateway + `/menu/:id/lengkap` | bareng |

## Cara jalanin service-menu

```bash
cd service-menu
npm install
cp .env.example .env        # Windows: copy .env.example .env
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

Akun seed: `admin / admin123` dan `pelanggan / pelanggan123`.

## Contoh pakai

```bash
# login
curl -X POST http://localhost:3001/auth/login -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# list menu (v1 / v2)
curl http://localhost:3001/v1/menu -H "Authorization: Bearer <TOKEN>"
curl "http://localhost:3001/v2/menu?kategori=makanan&page=1&limit=5" -H "Authorization: Bearer <TOKEN>"

# tambah menu (admin saja)
curl -X POST http://localhost:3001/v1/menu -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" -d '{"nama":"Nasi Campur","harga":20000,"kategori":"makanan"}'
```

## Aturan kerja kelompok

- Satu orang satu branch: `feat/menu`, `feat/pesanan`, `feat/ulasan`
- Jangan push langsung ke `main`, gabung lewat Pull Request
- `JWT_SECRET` harus sama di semua service
- Database tiap service terpisah (file `.db` masing-masing)
- Jangan commit `.env` dan file `.db`
