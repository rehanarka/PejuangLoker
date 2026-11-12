# Pejuang Loker

<<<<<<< Updated upstream
Portal lowongan kerja: cari lowongan, lamar, dan pantau progres lamaran.
=======
Portal lowongan kerja untuk seluruh Indonesia. Fokus produknya bukan sekadar daftar
lowongan, tetapi **kualitas informasi**: sumber asli selalu dicatat, tanggal
publikasi dan pemeriksaan terlihat, duplikasi direview manual, dan pencari kerja
bisa menyimpan lowongan serta memantau lamaran.

Dokumen produk: [`docs/PRD.md`](docs/PRD.md) · [`docs/DESIGN.md`](docs/DESIGN.md) ·
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/API.md`](docs/API.md)

## Fitur MVP

- Pencarian lowongan dengan kata kunci, lokasi, kategori, tipe kerja, tipe pekerjaan,
  pengalaman, gaji minimum, dan rentang publikasi. Filter tersimpan di URL.
- Detail lowongan dengan sumber asli, tanggal publikasi, tenggat, waktu pemeriksaan,
  persyaratan, benefit, profil perusahaan, dan lowongan serupa.
- Registrasi/login, profil & preferensi kandidat.
- Simpan lowongan (idempotent) dan tracker lamaran privat per pengguna.
- Panel admin: ringkasan, CRUD lowongan, moderasi status, impor CSV dengan preview
  per baris, review duplikat, audit log.
- Loading, empty, error, dan success feedback pada halaman utama.
- App shell responsif: sidebar collapsible di desktop, drawer di mobile, tema terang/gelap.
>>>>>>> Stashed changes

## Stack

| Layer | Teknologi |
| --- | --- |
| Frontend | Next.js 16 (App Router, RSC/SSR), TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query |
| Backend | NestJS 12, TypeScript (ESM), REST API |
| Database | PostgreSQL 17 + Prisma ORM |
| Queue | Redis 7 + BullMQ |
| Infra | Docker Compose, GitHub Actions, Nginx + Ubuntu VPS |

## Struktur

```
PejuangLoker/
├─ apps/
│  ├─ web/            # Next.js frontend (port 3000)
│  └─ api/            # NestJS backend (port 3001, prefix /api)
├─ packages/
│  └─ shared/         # tipe & kontrak yang dipakai web + api
├─ docker-compose.yml # Postgres + Redis lokal
└─ turbo.json
```

## Menjalankan

```bash
pnpm install
cp .env.example .env

pnpm infra:up     # Postgres + Redis via Docker
pnpm dev          # web :3000, api :3001, shared (watch)
```

Perintah lain:

```bash
pnpm build        # build semua package
pnpm typecheck
pnpm lint
pnpm test
```

- Web: http://localhost:3000
- API: http://localhost:3001/api
