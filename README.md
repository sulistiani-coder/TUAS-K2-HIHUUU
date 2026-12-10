# KulinerKu - Pesan Makanan Lokal

Tugas UAS Kelompok 2: arsitektur microservice (API Gateway + 4 service) dengan NestJS, Prisma, dan SQLite.

**Anggota:** Asti Ananta, Indah Nurhayati, Sulistiani Marzu
**Institusi:** Program Studi Sistem Informasi, STMIK Lombok

## Arsitektur

Klien hanya mengakses **gateway**. Gateway memverifikasi JWT, memeriksa role, lalu meneruskan request ke service yang sesuai. Setiap service punya database SQLite sendiri.

```
Client (Postman / Apollo Sandbox)
        |
   API GATEWAY :3000   <- verifikasi JWT, cek role, REST, GraphQL, komposisi
        |
        +-- service-auth     :3004  (auth.db)
        +-- service-menu     :3001  (menu.db)
        +-- service-pesanan  :3002  (pesanan.db)
        +-- service-ulasan   :3003  (ulasan.db)
```

| Folder | Port | Tanggung jawab | Database |
|---|---|---|---|
| `gateway` | 3000 | Pintu masuk tunggal, JWT, role, REST, GraphQL, komposisi | - |
| `service-auth` | 3004 | Register, login, refresh, logout, hash password | `auth.db` |
| `service-menu` | 3001 | Data menu dan harga | `menu.db` |
| `service-pesanan` | 3002 | Data pesanan dan status | `pesanan.db` |
| `service-ulasan` | 3003 | Rating dan komentar | `ulasan.db` |

## Cara Menjalankan

Prasyarat: Node.js (LTS, minimal 18) dan npm. Jalankan **setiap komponen di terminal terpisah**.

### 1. Service dengan database (auth, menu, pesanan, ulasan)

Langkah yang sama untuk keempatnya (ganti nama folder):

```bash
cd service-auth
npm install
copy .env.example .env        # Mac/Linux: cp .env.example .env
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

Isi `.env` masing-masing:

| Service | PORT | DATABASE_URL | Lainnya |
|---|---|---|---|
| service-auth | 3004 | `file:./auth.db` | `JWT_SECRET` |
| service-menu | 3001 | `file:./menu.db` | - |
| service-pesanan | 3002 | `file:./pesanan.db` | - |
| service-ulasan | 3003 | `file:./ulasan.db` | - |

### 2. Gateway

Gateway tidak memakai database, jadi tidak perlu perintah `prisma`.

```bash
cd gateway
npm install
copy .env.example .env
npm run start:dev
```

Isi `.env` gateway:

```
PORT=3000
JWT_SECRET="sama-persis-dengan-service-auth"
AUTH_URL=http://localhost:3004
MENU_URL=http://localhost:3001
PESANAN_URL=http://localhost:3002
ULASAN_URL=http://localhost:3003
```

> **Penting:** `JWT_SECRET` harus **sama persis** di `service-auth` dan `gateway`. Jika berbeda, semua token akan ditolak. Nilai asli disimpan di `.env` (tidak ikut ke Git); `.env.example` hanya contoh.

Urutan menyalakan: semua service dulu, gateway terakhir. Jika ada service yang belum jalan, gateway membalas `502` untuk route service tersebut.

## Akun Awal (Seed)

| Username | Password | Role |
|---|---|---|
| `admin` | `admin123` | admin |
| `pelanggan` | `pelanggan123` | pelanggan |

Pendaftaran lewat `/auth/register` selalu menghasilkan role `pelanggan`.

## Hak Akses

Semua pemeriksaan dilakukan di gateway. Endpoint selain `/auth/*` wajib login (header `Authorization: Bearer <access_token>`).

| Resource | Lihat | Buat | Ubah / Hapus |
|---|---|---|---|
| Menu | pelanggan, admin | admin | admin |
| Pesanan | pelanggan, admin | pelanggan, admin | admin (termasuk ubah status) |
| Ulasan | pelanggan, admin | pelanggan, admin | admin |
| Auth (register, login, refresh, logout) | semua | - | - |

Respons penolakan: `401` (token tidak ada, tidak valid, atau kedaluwarsa) dan `403` (role tidak punya akses). Access token berlaku 15 menit; gunakan `/auth/refresh` untuk memperbarui.

## Endpoint REST (lewat gateway, port 3000)

| Method | URL | Keterangan |
|---|---|---|
| POST | `/auth/register` | Daftar akun (role pelanggan) |
| POST | `/auth/login` | Login, dapat `access_token` dan `refresh_token` |
| POST | `/auth/refresh` | Body `{"refresh_token": "..."}`, token sekali pakai |
| POST | `/auth/logout` | Body `{"refresh_token": "..."}` |
| GET | `/v1/menu` | Daftar menu |
| GET | `/v2/menu?kategori=&search=&page=&limit=` | Daftar menu dengan filter dan pagination |
| GET | `/v1/menu/:id` | Detail menu |
| POST, PUT, DELETE | `/v1/menu`, `/v1/menu/:id` | Kelola menu (admin) |
| GET | `/v1/menu/:id/lengkap` | **Komposisi**: menu + ulasan + rata-rata rating |
| GET, POST | `/v1/pesanan` | Lihat dan buat pesanan |
| GET | `/v2/pesanan?status=&menuId=&page=&limit=` | Daftar pesanan dengan filter |
| PATCH | `/v1/pesanan/:id/status` | Ubah status (admin): diproses, diantar, selesai, dibatalkan |
| GET | `/v1/ulasan?menuId=` | Ulasan per menu |
| GET | `/v2/ulasan?menuId=&page=&limit=` | Ulasan dengan pagination dan rata-rata rating |
| POST | `/v1/ulasan` | Beri ulasan (rating 1 sampai 5) |

## GraphQL (gateway)

Buka `http://localhost:3000/graphql`. Header: `{"Authorization": "Bearer <access_token>"}`.

| Jenis | Operasi |
|---|---|
| Mutation publik | `login`, `register`, `refreshToken` |
| Query | `menus`, `menu(id)`, `menuLengkap(id)`, `ulasanByMenu(menuId)`, `pesananList`, `pesanan(id)` |
| Mutation | `createUlasan`, `createPesanan` |
| Mutation (admin) | `createMenu`, `updateMenu`, `deleteMenu`, `updatePesananStatus` |

Contoh:

```graphql
mutation { login(username: "admin", password: "admin123") { accessToken refreshToken role } }

query { menuLengkap(id: 1) { nama rataRataRating jumlahUlasan ulasan { rating komentar } } }
```

## Contoh Tes Cepat

1. `POST http://localhost:3000/auth/login` dengan body `{"username":"admin","password":"admin123"}`
2. Salin `access_token`, lalu `GET http://localhost:3000/v1/menu/1/lengkap` dengan Bearer token
3. Login sebagai `pelanggan`, lalu `POST /v1/menu`. Hasil yang benar: **403**

## Struktur Repositori

```
TUAS-K2-HIHUUU/
  gateway/          proxy, guard JWT dan role, GraphQL, komposisi
  service-auth/     register, login, refresh, logout
  service-menu/     CRUD menu
  service-pesanan/  CRUD pesanan dan status
  service-ulasan/   CRUD ulasan dan rating
  docs/             dokumen analisis dan perancangan (PDF)
  README.md
```

## Dokumen Analisis dan Perancangan

Berada di folder `docs/`:

1. Product Requirement Document
2. User Roles and Permissions
3. Database Schema
4. Context Constitution
5. Architecture Decision Record

## Aturan Kerja Kelompok

- Satu orang satu branch (`feat/nama-fitur`), gabung ke `main` lewat Pull Request
- Jalankan `git pull` sebelum mulai bekerja dan sebelum push
- Jangan commit `.env`, file `.db`, dan `node_modules`
- Database tiap service terpisah; antar-service hanya lewat API
- Hanya gateway yang memverifikasi token dan role; service domain tidak mengurus autentikasi

## Pemenuhan Syarat Tugas

| Syarat | Pemenuhan |
|---|---|
| 3 microservice + 1 API Gateway | menu, pesanan, ulasan + gateway (ditambah service-auth sesuai arahan dosen) |
| Endpoint komposisi >= 2 service | `/v1/menu/:id/lengkap` dan GraphQL `menuLengkap` |
| Database terpisah per service | 4 file SQLite terpisah |
| REST, GraphQL, JWT + 2 role | REST dan GraphQL di gateway, role admin dan pelanggan |
| Versioning /v1 dan /v2 | menu, pesanan, ulasan |
