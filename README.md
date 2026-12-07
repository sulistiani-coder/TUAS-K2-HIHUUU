# KulinerKu — Pesan Makanan Lokal

Tugas UAS Kelompok 2: 3 microservice + 1 API Gateway (NestJS, Prisma, SQLite).

## Arsitektur

Client hanya mengakses **gateway** (port 3000). Gateway meneruskan request ke service di belakangnya.

| Folder | Port | Isi | Penanggung jawab |
|---|---|---|---|
| `gateway` | 3000 | API Gateway + endpoint komposisi | Nasya |
| `service-menu` | 3001 | menu & harga, login (JWT) | Nasya |
| `service-pesanan` | 3002 | status pesanan | Nata |
| `service-ulasan` | 3003 | rating & ulasan | Indah |

Tiap service punya database SQLite sendiri.

## Cara menjalankan

Jalankan tiap service di terminal terpisah. Untuk setiap service, langkah awal yang sama:

```bash
cd <nama-folder>
npm install
copy .env.example .env      # Mac/Linux: cp .env.example .env
```

### service-menu (3001)

```bash
cd service-menu
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

Akun seed: `admin / admin123` dan `pelanggan / pelanggan123`.
GraphQL tersedia di `http://localhost:3001/graphql`.

### gateway (3000)

```bash
cd gateway
npm install
copy .env.example .env
npm run start:dev
```

Isi `.env` gateway:

```
PORT=3000
MENU_URL=http://localhost:3001
PESANAN_URL=http://localhost:3002
ULASAN_URL=http://localhost:3003
```

Jalankan **service-menu dulu**, baru gateway. Kalau service lain belum jalan, gateway membalas `502` untuk route service itu.

### service-pesanan dan service-ulasan

Ikuti pola `service-menu`, lalu jalankan dengan `npm run start:dev` (port 3002 dan 3003).

> `JWT_SECRET` harus **sama** di semua service.

## Endpoint (lewat gateway, port 3000)

| Method | URL | Keterangan |
|---|---|---|
| POST | `/auth/login` | Login, dapat `access_token` |
| GET | `/v1/menu` | Daftar menu |
| GET | `/v2/menu?kategori=&search=&page=&limit=` | Daftar menu + filter + pagination |
| GET | `/v1/menu/:id` | Detail menu |
| POST/PUT/DELETE | `/v1/menu` | Kelola menu (**admin saja**) |
| GET | `/v1/menu/:id/lengkap` | **Komposisi**: menu + ulasan + rata-rata rating |
| ALL | `/v1/pesanan`, `/v1/ulasan` | Diteruskan ke service masing-masing |

Semua endpoint selain login butuh header `Authorization: Bearer <token>`.

## Contoh tes cepat

1. `POST http://localhost:3000/auth/login` body `{"username":"admin","password":"admin123"}`
2. Salin `access_token`, lalu `GET http://localhost:3000/v1/menu/1/lengkap` dengan Bearer token

## Aturan kerja kelompok

- Satu orang satu branch: `feat/menu`, `feat/pesanan`, `feat/ulasan`
- Jangan push langsung ke `main`, gabung lewat Pull Request
- Jangan commit `.env` dan file `.db`
- Database tiap service terpisah, antar-service hanya lewat API

## Kontrak service-ulasan (dipakai gateway)

`GET /v1/ulasan?menuId=<id>` mengembalikan array:

```json
[{ "id": 1, "menuId": 1, "rating": 5, "komentar": "Enak" }]
```

## Status

- [x] service-menu (REST v1/v2, GraphQL, JWT + 2 role)
- [x] gateway (proxy + endpoint komposisi)
- [ ] service-pesanan
- [ ] service-ulasan
- [ ] Laporan dan screenshot
