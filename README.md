# PejuangLoker

Portal lowongan kerja untuk seluruh Indonesia. Fokus produknya bukan sekadar daftar
lowongan, tetapi **kualitas informasi**: sumber asli selalu dicatat, tanggal
publikasi dan pemeriksaan terlihat, duplikasi direview manual, dan pencari kerja
bisa menyimpan lowongan serta memantau lamaran.

Dokumen produk: [`docs/PRD.md`](docs/PRD.md) · [`docs/DESIGN.md`](docs/DESIGN.md) ·
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/API.md`](docs/API.md) ·
[`docs/DEPLOY_VERCEL_RAILWAY.md`](docs/DEPLOY_VERCEL_RAILWAY.md)

## Fitur MVP

- Pencarian lowongan dengan kata kunci, lokasi, kategori, tipe kerja, tipe pekerjaan,
  pengalaman, gaji minimum, dan rentang publikasi. Filter tersimpan di URL.
- Detail lowongan dengan sumber asli, tanggal publikasi, tenggat, waktu pemeriksaan,
  persyaratan, benefit, profil perusahaan, dan lowongan serupa.
- Registrasi/login, profil & preferensi kandidat.
- Simpan lowongan (idempotent) dan tracker lamaran privat per pengguna.
- Panel admin: ringkasan, CRUD lowongan, moderasi status, impor CSV dengan preview
  per baris, review duplikat, audit log.
- Pencarian lowongan berbasis kata kunci: worker mengambil hasil dari sumber yang
  mengizinkan (provider aktif: Kalibrr), menyaring preferensi, dedupe, lalu
  menyimpan sebagai `PENDING_REVIEW`.
- Referensi URL scraping untuk halaman listing/detail yang menyediakan JSON-LD
  `JobPosting`.
- Loading, empty, error, dan success feedback pada halaman utama.
- App shell responsif: sidebar collapsible di desktop, drawer di mobile, tema terang/gelap.

## Stack

| Layer | Teknologi |
| --- | --- |
| Frontend | Next.js 16 (App Router, RSC/SSR), TypeScript strict, Tailwind CSS v4, shadcn/base-ui, TanStack Query, Zod, Sonner |
| Backend | NestJS 12 (ESM), REST API, class-validator, JWT httpOnly cookie, bcrypt |
| Database | PostgreSQL 17 + Prisma ORM |
| Queue | Redis 7 + BullMQ + worker terpisah |
| Infra | pnpm workspace + Turborepo, Docker Compose, Nginx, GitHub Actions |

## Struktur

```text
PejuangLoker/
├─ apps/
│  ├─ web/                    # Next.js (port 3000)
│  ├─ api/                    # NestJS (port 3001, prefix /api/v1)
│  └─ worker/                 # BullMQ worker
├─ packages/
│  └─ shared/                 # tipe kontrak web + api
├─ infra/
│  ├─ docker/                 # Dockerfile api, web, worker
│  └─ nginx/                  # reverse proxy production
├─ docs/                      # PRD, DESIGN, ARCHITECTURE, API
├─ apps/api/prisma/           # schema & migration
├─ docker-compose.yml         # Postgres + Redis untuk development
└─ docker-compose.prod.yml    # stack production (api, web, worker, nginx)
```

## Prasyarat

- Node.js 22+ (dites di Node 24)
- pnpm 12
- Docker Desktop / Docker Engine + Compose

## Menjalankan lokal

```bash
pnpm install
cp .env.example .env
```

Sesuaikan `.env` jika perlu. Jika port `5432` sudah dipakai Postgres lain di mesinmu,
ubah `POSTGRES_PORT` (mis. `5433`) **dan** port di `DATABASE_URL` agar sama.

```bash
pnpm infra:up      # Postgres + Redis
pnpm db:generate    # generate Prisma client
pnpm db:deploy      # terapkan migrasi
pnpm db:seed        # kategori referensi + akun admin (jika env diisi)
pnpm dev            # web :3000, api :3001, worker
```

- Web: http://localhost:3000
- API: http://localhost:3001/api/v1
- Health: http://localhost:3001/api/v1/health

## Scraping berdasarkan kata kunci

Buka **Pencarian Scraping** di panel admin atau **Pencarian** di area kandidat.
Masukkan kata kunci dan lokasi (contoh: `developer`, `Indonesia`). Worker akan:

1. Mengambil hasil pencarian Kalibrr.
2. Memfilter judul/deskripsi dan lokasi.
3. Menyaring preferensi kandidat (admin tidak difilter).
4. Menormalkan URL dan mendeteksi duplikat.
5. Menyimpan lowongan baru sebagai `PENDING_REVIEW`.

Lowongan tidak langsung tampil publik sampai admin menyetujui. LinkedIn, Glints,
dan JobStreet hanya didukung lewat API resmi/izin; halaman mereka tidak di-scrape.

### Tidak ada data demo

Pilihan proyek ini adalah **tanpa data lowongan/company demo**. Seed hanya membuat:

1. 12 kategori referensi (Teknologi Informasi, Administrasi, Pendidikan, dst).
2. Satu akun admin dari `ADMIN_EMAIL` + `ADMIN_PASSWORD` di `.env` (bootstrap).

Isi katalog lewat **Panel admin → Kelola Lowongan** atau **Import Data** (CSV).
Segera ganti password admin sebelum deploy.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `pnpm dev` | jalankan web + api + worker (Turbo) |
| `pnpm build` | build semua workspace |
| `pnpm lint` | ESLint (web) + oxlint (api) |
| `pnpm typecheck` | TypeScript di semua workspace |
| `pnpm test` | unit test (Vitest) |
| `pnpm db:generate` | generate Prisma client |
| `pnpm db:migrate` | buat migrasi baru (development) |
| `pnpm db:deploy` | terapkan migrasi yang ada |
| `pnpm db:seed` | seed kategori + admin |
| `pnpm db:studio` | Prisma Studio |
| `pnpm infra:up` / `down` | Postgres + Redis via Docker |

## Alur admin singkat

1. Login dengan akun admin dari `.env`.
2. **Kelola Lowongan → Tambah lowongan** untuk input manual, atau **Import Data**
   untuk unggah CSV (maks. 2 MB / 500 baris).
3. Preview menampilkan validasi per baris. Baris invalid tidak diproses.
4. Commit membuat lowongan berstatus **Menunggu moderasi**.
5. Aktifkan lowongan lewat aksi di tabel. Semua tindakan tercatat di **Audit Log**.
6. Kandidat duplikat muncul di **Review Duplikat** dengan skor kemiripan; merge/ignore
   diputuskan manual.

Kolom CSV dan aturan validasi ada di [`docs/API.md`](docs/API.md#format-csv-impor).

## Production

```bash
cp .env.example .env.production   # isi POSTGRES_PASSWORD, JWT_SECRET, WEB_ORIGIN
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec api pnpm --filter @pejuang-loker/api prisma:deploy
```

- Nginx memproxikan `/api/` ke API dan `/` ke Next.js. Cookie sesi tetap same-origin.
- Build web mengosongkan `NEXT_PUBLIC_API_URL` agar browser memakai origin yang sama.
- Jalankan `COOKIE_SECURE=true` + HTTPS di production.
- Worker berbagi database dan Redis dengan API.
- Backup PostgreSQL terjadwal dan uji restore sebelum go-live.

CI di `.github/workflows/ci.yml` menjalankan lint, typecheck, unit test, dan build.

## Catatan kualitas data

- Jangan mengarang gaji, benefit, atau tanggal. Tampilkan “Tidak dicantumkan” jika
  sumber tidak menyediakannya.
- Bedakan “sumber tercatat”, “diperiksa”, dan “dikonfirmasi perusahaan”.
- Hormati ToS/robots/rate limit sumber. Impor hanya dari sumber yang mengizinkan.
- Endpoint admin selalu memeriksa role di backend; menyembunyikan menu di UI bukan
  pengganti otorisasi.
