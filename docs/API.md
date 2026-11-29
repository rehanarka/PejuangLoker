# API PejuangLokal

Base URL: `http://localhost:3001/api/v1` (development).

## Autentikasi

- `POST /auth/register` — membuat akun dan langsung menetapkan cookie sesi.
- `POST /auth/login` — login dan menetapkan cookie sesi.
- `POST /auth/logout` — menghapus cookie.
- `GET /auth/session` — sesi aktif (butuh cookie).

Cookie: `pejuang_token`, `httpOnly`, `SameSite=Lax`, `Path=/`, berlaku 7 hari.
Di production wajib HTTPS + `COOKIE_SECURE=true`.

Semua endpoint di bawah `/me/*` dan `/admin/*` membutuhkan cookie sesi.
Endpoint `/admin/*` juga membutuhkan role `ADMIN`.

## Format error

```json
{
  "statusCode": 400,
  "message": "Pesan yang bisa ditampilkan",
  "error": "Bad Request",
  "requestId": "uuid"
}
```

`message` bisa berupa array untuk error validasi.

## Pagination

Query: `page` (default 1), `perPage` (default 12, maks. 50).

```json
{
  "data": [],
  "meta": { "page": 1, "perPage": 12, "total": 0, "totalPages": 1 }
}
```

## Publik

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/jobs` | Cari lowongan aktif |
| GET | `/jobs/:slug` | Detail lowongan + sumber + lowongan serupa |
| GET | `/companies` | Direktori perusahaan dengan lowongan aktif |
| GET | `/companies/:slug` | Profil perusahaan + lowongan aktif |
| GET | `/categories` | Kategori + jumlah lowongan aktif |
| GET | `/locations` | Kota + jumlah lowongan aktif |
| GET | `/health` | Status API dan database |

### Parameter `GET /jobs`

| Param | Nilai |
| --- | --- |
| `q` | kata kunci (judul, deskripsi, perusahaan, skill) |
| `location` | kota/provinsi (contains) |
| `category` | slug kategori |
| `workMode` | `ONSITE`, `HYBRID`, `REMOTE` |
| `employmentType` | `FULL_TIME`, `PART_TIME`, `CONTRACT`, `INTERNSHIP`, `FREELANCE` |
| `experienceLevel` | `ENTRY`, `JUNIOR`, `MID`, `SENIOR`, `LEAD` |
| `salaryMin` | angka rupiah |
| `postedWithin` | jumlah hari (1–90) |
| `sort` | `newest`, `deadline`, `relevance` |
| `page`, `perPage` | pagination |

## Kandidat (`/me`)

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/me` | User + profil |
| PATCH | `/me/profile` | Perbarui nama/profil/preferensi |
| GET | `/me/saved-jobs` | Daftar lowongan tersimpan |
| POST | `/me/saved-jobs` | Body `{ "jobId": "uuid" }`, idempotent |
| DELETE | `/me/saved-jobs/:jobId` | Hapus simpanan |
| GET | `/me/applications` | Tracker + event |
| POST | `/me/applications` | Body `{ jobId, status?, appliedAt?, notes? }` |
| PATCH | `/me/applications/:id` | Body `{ status?, appliedAt?, notes? }` |
| POST | `/me/applications/:id/events` | Body `{ status, note? }` |
| GET | `/me/scrape-searches` | Pencarian kata kunci milik user |
| POST | `/me/scrape-searches` | Body `{ keyword, location?, pages?, frequencyHours? }` |
| PATCH | `/me/scrape-searches/:id` | Ubah status/jadwal |
| DELETE | `/me/scrape-searches/:id` | Hapus pencarian |
| POST | `/me/scrape-searches/:id/run` | Masukkan pencarian ke queue |
| GET | `/me/scrape-sources` | Referensi URL milik user |
| POST | `/me/scrape-sources` | Body `{ url, label?, mode?, frequencyHours? }` |

Status aplikasi: `INTERESTED`, `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `OFFER`,
`REJECTED`, `WITHDRAWN`.

## Admin

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/admin/stats` | Ringkasan operasional |
| GET | `/admin/scrape-searches` | Semua pencarian kata kunci |
| POST | `/admin/scrape-searches` | Body `{ keyword, location?, pages?, frequencyHours? }` |
| PATCH | `/admin/scrape-searches/:id` | Ubah status/jadwal |
| DELETE | `/admin/scrape-searches/:id` | Hapus pencarian |
| POST | `/admin/scrape-searches/:id/run` | Jalankan sekarang |
| GET | `/admin/scrape-sources` | Semua referensi URL |
| POST | `/admin/scrape-sources` | Tambah referensi URL |
| GET | `/admin/jobs` | Filter `status`, `q`, `page`, `perPage` |
| GET | `/admin/jobs/:id` | Detail untuk form edit |
| POST | `/admin/jobs` | Buat lowongan |
| PATCH | `/admin/jobs/:id` | Perbarui lowongan |
| POST | `/admin/jobs/:id/status` | Body `{ "status": "ACTIVE" }` |
| POST | `/admin/jobs/:id/check` | Perbarui `lastCheckedAt` |
| GET | `/admin/companies` | Daftar perusahaan untuk select |
| POST | `/admin/companies` | Buat perusahaan |
| GET | `/admin/imports` | 20 batch terakhir |
| GET | `/admin/imports/:id` | Batch + baris |
| POST | `/admin/imports` | Multipart field `file` (CSV) → preview |
| POST | `/admin/imports/:id/commit` | Proses baris valid |
| GET | `/admin/duplicates` | Filter `status` (`PENDING` default) |
| POST | `/admin/duplicates/:id/resolve` | Body `{ action: "MERGE", keepJobId }` atau `{ action: "IGNORE" }` |
| GET | `/admin/audit-logs` | Filter `actor`, `action`, `entityType`, pagination |

### Transisi status lowongan

| Dari | Boleh ke |
| --- | --- |
| `DRAFT` | `PENDING_REVIEW`, `ACTIVE`, `ARCHIVED` |
| `PENDING_REVIEW` | `ACTIVE`, `REJECTED`, `ARCHIVED` |
| `ACTIVE` | `EXPIRED`, `CLOSED`, `ARCHIVED`, `PENDING_REVIEW` |
| `EXPIRED` | `ACTIVE`, `CLOSED`, `ARCHIVED` |
| `CLOSED` | `ACTIVE`, `ARCHIVED` |
| `REJECTED` | `PENDING_REVIEW`, `ARCHIVED` |
| `ARCHIVED` | `DRAFT`, `PENDING_REVIEW`, `ACTIVE` |

## Format CSV impor

Header yang dikenali:

```text
title,company,company_website,city,province,work_mode,employment_type,experience_level,category,salary_min,salary_max,description,requirements,benefits,skills,source_name,source_url,deadline,published_at
```

- Wajib: `title`, `company`, `city`, `description` (min. 20 karakter), `source_url`.
- Enum memakai nilai lowercase: `onsite`, `full_time`, `entry`, dst.
- `requirements`, `benefits`, `skills` dipisahkan `|` (dalam sel CSV).
- Tanggal memakai `YYYY-MM-DD`.
- Maksimal 2 MB dan 500 baris.
- Semua lowongan hasil impor dibuat sebagai `PENDING_REVIEW`.

## Rate limit

Default 120 request/menit per IP. Login/register memiliki batas lebih ketat.
