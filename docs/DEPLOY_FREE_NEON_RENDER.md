# Deploy gratis: Vercel + Neon + Upstash + Render + GitHub Actions cron

Tanpa VPS dan tanpa Railway. Worker tidak hidup terus; scraping dijalankan
sebagai job sekali-jalan oleh GitHub Actions setiap jam.

```text
Browser ── https://<app>.vercel.app/api/v1/*   (same origin, di-proxy)
   │
   ▼  Next.js rewrites
Render API (NestJS) ── Neon Postgres
   │
   └── Upstash Redis

GitHub Actions (cron per jam)
   └── node apps/worker/dist/index.js --once
       └── scrape preferensi yang jatuh tempo → Neon
```

---

## 0. Ringkasan layanan

| Bagian | Layanan | Catatan |
| --- | --- | --- |
| Web | Vercel (Hobby) | gratis |
| API | Render (Free Web Service) | tidur saat idle, cold start ±30–60 dtk |
| Database | Neon (Free) | Postgres serverless |
| Redis | Upstash (Free) | TLS, `rediss://` |
| Worker | GitHub Actions cron | sekali-jalan, tidak perlu server |
| Migrasi | Render start command | `prisma:deploy` sebelum start |

Karena worker hanya jalan per jam, `QUEUE_ENABLED=false` di API. Tombol
"Jalankan" di UI akan menampilkan pesan bahwa scraping berjalan lewat cron.

---

## 1. Neon — Postgres

1. Buat project di https://neon.tech, pilih region terdekat (Singapore).
2. Salin connection string, tambahkan `?sslmode=require`:

```env
DATABASE_URL=postgresql://user:pass@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&schema=public
```

Catat sebagai secret untuk Render dan GitHub.

---

## 2. Upstash — Redis

1. Buat database Redis di https://upstash.com, region terdekat.
2. Salin **`UPSTASH_REDIS_URL`** (diawali `rediss://`), bukan REST token.

```env
REDIS_URL=rediss://default:PASSWORD@xxx.upstash.io:6379
```

Redis hanya dipakai bila worker dijalankan sebagai service terus-menerus.
Untuk mode cron, Redis opsional; isi tetap agar tidak perlu ubah kode.

---

## 3. Render — API

**Blueprint dulu (cara tercepat):** file `render.yaml` di root repo sudah siap — di Render
pilih **New → Blueprint**, hubungkan repo, Render membaca service `pejuangloker-api` +
database `pejuangloker-db` otomatis. Isi manual hanya `REDIS_URL`, `ADMIN_EMAIL`,
`ADMIN_PASSWORD` (ditandai `sync: false`).

Manual (kalau tidak pakai blueprint):

1. New → **Web Service** → hubungkan repo GitHub.
2. Language: **Docker**.
3. Dockerfile path: `infra/docker/api.Dockerfile`
4. Docker build context: `.`
5. Health check path: `/api/v1/health`
6. Instance type: Free

**Environment**

```env
NODE_ENV=production
PORT=10000
DATABASE_URL=<Neon connection string>
REDIS_URL=<Upstash URL>
QUEUE_ENABLED=false
JWT_SECRET=<random ≥32 karakter>
WEB_ORIGIN=https://<app>.vercel.app
COOKIE_SECURE=true
COOKIE_SAME_SITE=lax
ADMIN_EMAIL=<email admin>
ADMIN_PASSWORD=<password kuat>
ADMIN_NAME=Admin PejuangLoker
```

**Start command** (Render memakai `CMD` Dockerfile; set override di dashboard):

```bash
pnpm --filter @pejuang-loker/api prisma:deploy && node apps/api/dist/main.js
```

Catat URL API, misalnya `https://pejuangloker-api.onrender.com`.

**Seed admin** sekali, dari Shell Render:

```bash
pnpm --filter @pejuang-loker/api seed
```

---

## 4. Vercel — Web

1. Import repo yang sama.
2. Root Directory: `apps/web`
3. Framework: Next.js
4. Install: `pnpm install --frozen-lockfile`
5. Build: `pnpm --filter @pejuang-loker/web build`

**Environment (Production)**

```env
NEXT_PUBLIC_API_URL=
API_URL=https://pejuangloker-api.onrender.com
API_PROXY_TARGET=https://pejuangloker-api.onrender.com
```

`NEXT_PUBLIC_API_URL` sengaja kosong: browser memanggil `/api/v1` di domain
Vercel, lalu Next.js mem-proxy ke Render. Cookie tetap first-party.

Setelah deploy, set `WEB_ORIGIN=https://<domain-vercel>` di Render lalu redeploy API.

---

## 5. GitHub Actions — cron scraping

Workflow: `.github/workflows/scrape-cron.yml`, jadwal tiap jam (UTC).

Tambahkan di repo → Settings → Secrets and variables → Actions:

**Secrets**

| Nama | Nilai |
| --- | --- |
| `DATABASE_URL` | connection string Neon |
| `REDIS_URL` | URL Upstash |

Itu saja. Worker membaca preferensi yang `nextRunAt <= now`, memprosesnya, lalu
keluar. Tidak butuh secret API.

Uji manual: Actions → **Scrape cron** → **Run workflow**.

Set timeout job 30 menit dan `SCRAPER_CRON_DEADLINE_MS=1200000` (20 menit) agar
pekerjaan berhenti rapi sebelum GitHub memutus job.

---

## 6. Kenapa cron, bukan worker permanen

Render free menidurkan service idle dan tidak menyediakan worker gratis.
Dengan cron:

- Tidak ada proses yang perlu hidup 24 jam.
- Biaya nol.
- Scraping berjalan terjadwal tiap jam, sesuai frekuensi yang dibutuhkan.

Konsekuensi: tidak ada proses antrean real-time. Tombol "Jalankan" di UI tidak
langsung memproses karena `QUEUE_ENABLED=false`; scraping menunggu jadwal cron.
Untuk memaksa segera, jalankan workflow manual dengan `workflow_dispatch`.

---

## 7. Checklist

- [ ] `https://<api>.onrender.com/api/v1/health` 200
- [ ] `https://<app>.vercel.app/api/v1/health` 200 (proxy jalan)
- [ ] Login berhasil, cookie domain = domain Vercel
- [ ] Refresh dashboard tetap login
- [ ] Migrasi jalan saat deploy Render
- [ ] Seed admin dijalankan sekali
- [ ] Workflow **Scrape cron** sukses saat Run workflow
- [ ] `WEB_ORIGIN` berisi domain Vercel
- [ ] `NEXT_PUBLIC_API_URL` kosong di Vercel

## 8. Masalah umum

**API Render 502 / lambat**
Free tier tidur. Buka `/api/v1/health` dulu untuk membangunkan, lalu ulangi.

**`/api/v1/health` di Vercel 404**
`API_PROXY_TARGET`/`API_URL` belum ada saat build. Set lalu redeploy.

**Login langsung logout**
Pastikan `NEXT_PUBLIC_API_URL` kosong agar cookie first-party.

**Prisma error `P1001`**
Neon butuh `sslmode=require`; pastikan connection string lengkap.

**Cron gagal konek database**
Secret `DATABASE_URL` di GitHub harus sama dengan Render, termasuk `sslmode`.

**Scraping tidak menambah lowongan**
Cek `ScrapeSearch.nextRunAt` sudah lewat, dan log job di GitHub Actions.
