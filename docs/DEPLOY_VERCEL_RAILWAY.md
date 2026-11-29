# Deploy — Vercel + Railway

Bisa tanpa VPS. Pola yang dipakai: browser **tidak** memanggil API lintas domain.
Next.js di Vercel mem-proxy `/api/v1/*` ke Railway, jadi cookie auth tetap
**first-party** dan tidak butuh `SameSite=None`.

```text
Browser ── https://pejuangloker.vercel.app/api/v1/*  (same origin)
   │
   ▼  Next.js rewrites (API_PROXY_TARGET)
Railway API ── Railway Postgres
   │
   └── Railway Redis ── Railway Worker (BullMQ)
```

---

## 1. Persiapan

1. Commit dan push ke branch yang terhubung ke Vercel/Railway.
2. Siapkan nilai:

```env
JWT_SECRET=<random minimal 32 karakter>
POSTGRES_PASSWORD=<password kuat>
```

---

## 2. Railway — database

1. Buat project Railway.
2. Tambahkan **PostgreSQL** dan **Redis**.
3. Gunakan reference variable dari plugin:

```env
DATABASE_URL=${{Postgres.DATABASE_URL}}
REDIS_URL=${{Redis.REDIS_URL}}
```

---

## 3. Railway — API

Service baru dari repo yang sama.

- Builder: Dockerfile
- Dockerfile: `infra/docker/api.Dockerfile`
- Root directory: `.`
- Healthcheck path: `/api/v1/health`
- Target port: `3001`

**Environment**

```env
NODE_ENV=production
PORT=3001
DATABASE_URL=${{Postgres.DATABASE_URL}}
REDIS_URL=${{Redis.REDIS_URL}}
QUEUE_ENABLED=true
JWT_SECRET=<secret panjang>
WEB_ORIGIN=https://<project>.vercel.app
COOKIE_SECURE=true
COOKIE_SAME_SITE=lax
```

**Start command** (jalankan migrasi sebelum start):

```bash
pnpm --filter @pejuang-loker/api prisma:deploy && node apps/api/dist/main.js
```

Setelah hidup:
1. Generate public domain Railway.
2. Cek `https://<api>/api/v1/health`.

**Seed admin** sekali dari Railway shell:

```bash
pnpm --filter @pejuang-loker/api seed
```

Isi `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` sebagai environment service API sebelum seed.

---

## 4. Railway — Worker

Service kedua dari repo yang sama.

- Dockerfile: `infra/docker/worker.Dockerfile`
- Root directory: `.`
- Tidak perlu public domain

**Environment**

```env
NODE_ENV=production
DATABASE_URL=${{Postgres.DATABASE_URL}}
REDIS_URL=${{Redis.REDIS_URL}}
SCRAPER_USER_AGENT=PejuangLokerBot/1.0 (+https://pejuanglokal.id/bot)
SCRAPER_MAX_SOURCES_PER_RUN=10
SCRAPER_MAX_JOBS_PER_SEARCH=60
SCRAPER_REQUEST_DELAY_MS=2500
SCRAPER_TIMEOUT_MS=15000
SCRAPER_BLOCKED_HOSTS=linkedin.com,jobstreet.co.id,jobstreet.com,glints.com
```

---

## 5. Vercel — Web

1. Import repo GitHub yang sama.
2. Framework: **Next.js**.
3. Root Directory: `apps/web`.
4. Install: `pnpm install --frozen-lockfile`
5. Build: `pnpm --filter @pejuang-loker/web build`

**Environment Vercel (Production)**

```env
NEXT_PUBLIC_API_URL=
API_URL=https://<api>.up.railway.app
API_PROXY_TARGET=https://<api>.up.railway.app
```

| Variable | Fungsi |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Kosong → browser memanggil `/api/v1` di origin Vercel |
| `API_URL` | Dipakai SSR Next.js memanggil API langsung |
| `API_PROXY_TARGET` | Tujuan rewrite `/api/v1/*`; fallback ke `API_URL` |

`API_PROXY_TARGET` dan `API_URL` dibaca **saat build**, jadi ubah lalu redeploy bila URL Railway berubah.

Setelah deploy:
1. Salin domain production Vercel.
2. Set `WEB_ORIGIN=https://<domain-vercel>` di Railway API.
3. Redeploy API.

---

## 6. Kenapa bukan cookie lintas domain

Kalau browser memanggil `https://api.up.railway.app` dari `https://app.vercel.app`,
cookie jadi third-party dan wajib `SameSite=None`. Itu rentan diblokir Safari/ITP
dan pembatasan third-party cookie.

Dengan rewrite, request tetap ke domain Vercel lalu diteruskan server-side ke
Railway. Cookie menjadi first-party, `SameSite=Lax` cukup, dan tidak ada CORS.

CORS tetap ada di API untuk development dan bila API dipanggil langsung.
Isi `WEB_ORIGIN` dengan domain yang diizinkan.

---

## 7. Checklist

- [ ] `https://<api>/api/v1/health` 200
- [ ] `https://<domain-vercel>/api/v1/health` 200 (proxy jalan)
- [ ] Login berhasil dan cookie `pejuang_token` domain = domain Vercel
- [ ] Refresh dashboard tetap login
- [ ] Logout menghapus cookie
- [ ] Migrasi jalan saat deploy
- [ ] Seed admin dijalankan sekali
- [ ] Worker terhubung ke Redis
- [ ] `WEB_ORIGIN` berisi domain Vercel

## 8. Masalah umum

**`/api/v1/health` di Vercel 404**
`API_PROXY_TARGET`/`API_URL` belum ada saat build. Set lalu redeploy.

**Login sukses tapi langsung logout**
Pastikan memanggil `/api/v1` di domain sendiri (`NEXT_PUBLIC_API_URL` kosong),
bukan URL Railway langsung.

**CORS error**
Hanya muncul bila memanggil API lintas domain langsung. Tambahkan domain ke
`WEB_ORIGIN` (pisahkan koma).

**API 502 di Railway**
Set target port `3001` atau environment `PORT=3001`.

**Data kosong**
Jalankan `prisma:deploy` dan seed. Database Railway baru tidak berisi data lokal.

**Scraping tidak jalan**
Pastikan service worker hidup, `REDIS_URL` sama dengan API, dan `QUEUE_ENABLED=true`.
