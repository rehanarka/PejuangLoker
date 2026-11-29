# Arsitektur PejuangLokal

Dokumen ini merangkum keputusan teknis implementasi MVP. Kebutuhan produk ada di
[`PRD.md`](./PRD.md), arah visual ada di [`DESIGN.md`](./DESIGN.md), dan kontrak
endpoint ada di [`API.md`](./API.md).

## 1. Bentuk sistem

PejuangLokal memakai **modular monolith**:

- `apps/web` — Next.js App Router (RSC/SSR) untuk halaman publik, kandidat, dan admin.
- `apps/api` — NestJS REST API, autentikasi, otorisasi, domain logic, dan operasi admin.
- `apps/worker` — proses BullMQ terpisah untuk pekerjaan terjadwal.
- `packages/shared` — tipe kontrak yang dipakai web dan API.
- PostgreSQL — sumber data utama.
- Redis — queue dan job scheduler (BullMQ).
- Nginx — reverse proxy di production.

```mermaid
flowchart LR
    U[Browser] --> W[Next.js web]
    W -->|/api/v1 + cookie| A[NestJS API]
    A --> DB[(PostgreSQL)]
    A --> R[(Redis / BullMQ)]
    R --> K[Worker]
    K --> DB
    A --> S[Audit log]
```

Alasan memilih monolith: satu tim kecil, transaksi lintas domain mudah, dan
deployment sederhana. Modul tetap dipisah agar bisa diekstrak jika skala menuntut.

## 2. Modul API

| Modul | Tanggung jawab |
| --- | --- |
| `auth` | register, login, logout, cookie JWT httpOnly |
| `me` | profil pengguna, preferensi |
| `jobs` | pencarian publik, filter, detail, lowongan serupa |
| `companies` | direktori dan profil perusahaan |
| `catalog` | kategori dan lokasi |
| `saved-jobs` | simpan/hapus lowongan (idempotent) |
| `applications` | tracker lamaran + riwayat event |
| `admin/jobs` | CRUD, transisi status, tandai diperiksa |
| `admin/imports` | CSV preview, validasi per baris, commit |
| `admin/duplicates` | kandidat duplikat, merge/ignore |
| `admin/audit-logs` | riwayat tindakan sensitif |
| `health` | status API dan koneksi database |

Guard keamanan:

- `JwtAuthGuard` membaca cookie `pejuang_token` (httpOnly, SameSite=Lax, 7 hari).
- `RolesGuard` + `@Roles('ADMIN')` melindungi seluruh endpoint admin.
- Setiap query data kandidat difilter dengan `userId` dari token, bukan dari input.
- `ValidationPipe` global memakai whitelist dan transformasi DTO.

## 3. Model data

Entitas inti mengikuti PRD §11:

- `User`, `UserProfile`, `NotificationPreference`
- `Company`, `CompanyLocation`
- `Job`, `JobSource`, `JobCategory`, `JobSkill`
- `SavedJob`, `Application`, `ApplicationEvent`
- `ImportBatch`, `ImportRow`
- `DuplicateCandidate`, `AuditLog`

Aturan penting:

- Setiap lowongan idealnya memiliki minimal satu `JobSource` (URL sumber asli).
- `SavedJob` unik per `(userId, jobId)`; `Application` unik per `(userId, jobId)`.
- ID publik memakai UUID.
- Lowongan aktif harus punya `lastCheckedAt` yang bisa ditampilkan sebagai freshness.
- Status lowongan: `DRAFT`, `PENDING_REVIEW`, `ACTIVE`, `EXPIRED`, `CLOSED`,
  `REJECTED`, `ARCHIVED`. Transisi divalidasi di service admin.

## 4. Pencarian dan filter

- Query string adalah sumber kebenaran; UI menulis filter ke URL.
- Filter divalidasi dengan allowlist DTO: `q`, `location`, `category`, `workMode`,
  `employmentType`, `experienceLevel`, `salaryMin`, `postedWithin`, `sort`.
- Hasil publik hanya `status = ACTIVE`.
- Pagination wajib (`page`, `perPage` maks. 50).
- Index database disediakan untuk status + tanggal publikasi, lokasi, tipe kerja,
  tipe pekerjaan, kategori, perusahaan, dan deadline.
- Untuk dataset MVP, pencarian teks memakai `contains` case-insensitive. Jika volume
  data tumbuh, langkah berikutnya adalah PostgreSQL FTS/`tsvector` atau search engine.

## 5. Ingestion dan deduplikasi

Alur impor CSV:

1. Admin mengunggah file (maks. 2 MB / 500 baris).
2. API menyimpan `ImportBatch` + `ImportRow` dan mengembalikan preview per baris.
3. Baris divalidasi: kolom wajib, enum, angka, tanggal, URL, dan `source_url`.
4. Admin commit. Hanya baris `VALID` yang diproses.
5. Setiap baris membuat/menemukan company dan kategori, lalu membuat `Job` dengan
   status `PENDING_REVIEW` dan satu `JobSource`.
6. Sistem menghitung skor kemiripan terhadap lowongan lain (judul 60%, perusahaan
   25%, kota 15%). Skor ≥ 0.72 masuk antrean `DuplicateCandidate`.
7. Admin memutuskan merge atau ignore. Merge memindahkan sumber ke lowongan yang
   dipertahankan dan mengarsipkan lowongan lainnya. Tidak ada auto-merge.

Alasan tidak auto-merge: false positive merusak kepercayaan data. Keputusan tetap
di tangan admin.

## 6. Queue dan worker

- `QUEUE_ENABLED=true` mengaktifkan BullMQ di API.
- API mendaftarkan scheduler `expire-overdue-jobs` setiap 6 jam,
  `scrape-due-sources` setiap jam, dan `scrape-due-searches` setiap jam pada menit
  ke-15.
- Worker memproses lowongan `ACTIVE` yang `deadline < now` menjadi `EXPIRED`.
- `scrape-source` mengambil URL referensi yang didaftarkan admin/kandidat.
- `scrape-search` mengambil hasil kata kunci dari provider yang diizinkan
  (saat ini Kalibrr), memfilter preferensi, dedupe, lalu menyimpan
  `PENDING_REVIEW`.
- Sumber yang melarang scraping (LinkedIn, Glints, JobStreet) tidak diproses;
  integrasi hanya lewat API resmi/izin.
- Queue dibuat opsional agar pengembangan tanpa Redis tetap bisa berjalan
  (`QUEUE_ENABLED=false`).

## 7. Keamanan dan privasi

- Password di-hash dengan bcrypt (cost 12).
- JWT disimpan di cookie httpOnly; tidak ada token di localStorage.
- `COOKIE_SECURE=true` wajib di production HTTPS.
- Rate limit global dan limit lebih ketat untuk login/register.
- Error respons konsisten dan menyertakan `requestId`.
- Audit log mencatat create/update/status/check/import/duplicate.
- Data pribadi (saved jobs, aplikasi, catatan, profil) difilter per pengguna.
- Tidak ada scraping yang melanggar ToS. Impor harus dari sumber yang diizinkan.

## 8. Deployment

- Development: Docker Compose untuk PostgreSQL + Redis, lalu `pnpm dev`.
- Production: `docker-compose.prod.yml` menjalankan Postgres, Redis, API, worker,
  web, dan Nginx. Konfigurasi Nginx ada di `infra/nginx/pejuanglokal.conf`.
- Migrasi dijalankan sebagai langkah deploy (`pnpm db:deploy`), bukan otomatis saat
  container start.
- CI: GitHub Actions menjalankan lint, typecheck, unit test, dan build.

## 9. Batasan MVP

- Belum ada employer portal, auto-apply, email verification, atau notifikasi.
- Import berjalan sinkron di request; untuk file besar perlu dipindahkan ke worker.
- Belum ada object storage untuk logo/CV.
- Belum ada PostgreSQL FTS khusus; pencarian masih `ILIKE`.
- Pemeriksaan ulang sumber masih manual (tombol “Tandai diperiksa”) dan job
  kedaluwarsa terjadwal.
