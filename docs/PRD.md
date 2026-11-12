# PejuangLokal --- Product Requirements Document (PRD)

**Versi:** 1.0\
**Status:** Draft untuk MVP\
**Tanggal:** 12 November 2026\
**Produk:** PejuangLokal --- platform pencarian dan pengelolaan lowongan
kerja lokal\
**Dokumen terkait:** `DESIGN.md`

------------------------------------------------------------------------

## 1. Ringkasan Produk

PejuangLokal adalah platform pencarian kerja yang membantu pencari kerja
menemukan lowongan yang relevan, terutama di wilayah Jember, Banyuwangi,
Bondowoso, dan wilayah sekitar. Platform menggabungkan lowongan dari
sumber yang diizinkan, perusahaan/mitra yang mendaftarkan lowongan,
serta input kurasi admin.

Nilai utama produk bukan hanya menampilkan daftar lowongan. PejuangLokal
berfokus pada **kualitas informasi**: sumber lowongan jelas, tanggal
publikasi dan tenggat ditampilkan, status lowongan dipantau, duplikasi
dikurangi, dan pengguna dapat melacak lamaran mereka.

Produk dimulai sebagai **modular monolith** agar lebih mudah
dikembangkan dan dioperasikan oleh tim kecil. Pemrosesan impor,
deduplikasi, dan pemeriksaan status dijalankan melalui background
worker.

## 2. Masalah yang Ingin Diselesaikan

1.  Informasi lowongan lokal tersebar di banyak situs, media sosial, dan
    kanal perusahaan.
2.  Pencari kerja sulit memastikan apakah lowongan masih aktif.
3.  Informasi penting seperti lokasi, tipe kerja, gaji, syarat, tanggal
    posting, dan deadline sering tidak konsisten.
4.  Lowongan yang sama dapat muncul berkali-kali dari sumber berbeda.
5.  Pencari kerja kesulitan mengingat lowongan yang disimpan dan status
    lamaran yang sudah dikirim.

## 3. Tujuan dan Indikator Keberhasilan

### Tujuan MVP

-   Memudahkan pencari kerja menemukan lowongan melalui pencarian dan
    filter.
-   Menyediakan detail lowongan dengan sumber dan tanggal yang
    transparan.
-   Memberi admin alat untuk mengimpor, memeriksa, menggabungkan
    duplikasi, dan memperbarui status lowongan.
-   Memungkinkan pengguna menyimpan lowongan dan mencatat progres
    lamaran.

### Indikator keberhasilan MVP

  -----------------------------------------------------------------------
  Indikator                                   Target awal untuk pengujian
  ------------------------------ ----------------------------------------
  Lowongan memiliki sumber yang                                      100%
  dapat ditelusuri               

  Lowongan aktif yang                                                100%
  ditampilkan memiliki tanggal   
  pemeriksaan                    

  Duplikasi pada dataset uji                                        ≥ 85%
  yang terdeteksi otomatis       

  Pencarian/filter menghasilkan            p95 \< 700 ms pada dataset uji
  respons API                    

  Alur utama (cari → detail →                        100% skenario kritis
  simpan) lulus E2E test         

  Pengguna dapat mencatat dan                        Berfungsi end-to-end
  memperbarui status lamaran     
  -----------------------------------------------------------------------

Target di atas adalah sasaran pengujian awal, bukan klaim performa yang
sudah tercapai.

## 4. Pengguna dan Hak Akses

### 4.1 Guest

-   Melihat daftar dan detail lowongan.
-   Menggunakan pencarian dan filter.
-   Membuka tautan sumber atau halaman lamaran eksternal.
-   Tidak dapat menyimpan lowongan atau menggunakan application tracker
    sampai login.

### 4.2 Job Seeker

-   Semua kemampuan Guest.
-   Mengelola profil dasar dan preferensi pekerjaan.
-   Menyimpan/menghapus lowongan favorit.
-   Mencatat lamaran secara manual.
-   Memperbarui status lamaran dan menambahkan catatan pribadi.
-   Mengatur notifikasi lowongan yang cocok (fitur setelah MVP).

### 4.3 Employer (fase berikutnya)

-   Membuat dan mengelola profil perusahaan.
-   Mengajukan lowongan untuk ditinjau.
-   Melihat status moderasi lowongan.
-   Tidak dapat mempublikasikan lowongan tanpa proses verifikasi.

### 4.4 Admin / Moderator

-   Mengelola pengguna, perusahaan, lowongan, kategori, lokasi, dan
    sumber.
-   Mengimpor lowongan melalui CSV/API/feed yang diizinkan.
-   Meninjau lowongan yang diajukan.
-   Menggabungkan atau menandai duplikasi.
-   Memperbarui status aktif, kedaluwarsa, ditutup, atau ditarik.
-   Melihat audit log dan riwayat perubahan.

## 5. Ruang Lingkup

### 5.1 MVP --- wajib dibuat

**Public job discovery** - Halaman beranda/daftar lowongan. - Pencarian
kata kunci. - Filter lokasi, kategori/role, tipe kerja, tipe pekerjaan,
pengalaman, dan kisaran gaji bila tersedia. - Sorting: terbaru, deadline
terdekat, relevansi. - Pagination atau cursor pagination. - Detail
lowongan dengan deskripsi, persyaratan, perusahaan, lokasi, tipe kerja,
tanggal publikasi, deadline, status pemeriksaan, dan sumber. - Empty
state, loading state, error state, dan filter reset.

**Account** - Registrasi, login, logout. - Verifikasi email dapat
ditambahkan setelah alur autentikasi dasar stabil. - Profil pencari
kerja sederhana.

**Saved jobs & application tracker** - Simpan dan hapus lowongan. -
Catat lamaran secara manual. - Status: `INTERESTED`, `APPLIED`,
`ASSESSMENT`, `INTERVIEW`, `OFFER`, `REJECTED`, `WITHDRAWN`. - Catatan
pribadi dan tanggal aktivitas. - Data tracker bersifat privat per
pengguna.

**Admin & ingestion** - Dashboard ringkas. - CRUD lowongan dan
perusahaan. - Manajemen sumber. - Impor CSV dengan validasi dan preview
sebelum commit. - Status moderasi. - Deteksi kandidat duplikasi. - Audit
log untuk tindakan sensitif. - Penjadwalan pemeriksaan ulang status
untuk sumber yang mendukungnya.

**Engineering** - REST API terdokumentasi. - Validasi request dan error
format konsisten. - Unit, integration, dan end-to-end test untuk alur
kritis. - Docker Compose untuk development. - CI pipeline dan deployment
staging/production. - Logging terstruktur dan health endpoint.

### 5.2 Tidak termasuk MVP

-   Auto-apply atau pengiriman lamaran otomatis.
-   Scraping yang melanggar ketentuan layanan, robots policy,
    autentikasi, atau hak akses sumber.
-   AI resume builder dan AI interview coach.
-   Chat real-time kandidat--rekruter.
-   Payroll, ATS perusahaan lengkap, dan HRIS.
-   Pembayaran/iklan berbayar.
-   Aplikasi native iOS/Android.

## 6. User Journey Utama

### Journey A --- Menemukan lowongan

1.  Pengguna membuka halaman Cari Kerja.
2.  Pengguna mengetik kata kunci atau memilih filter.
3.  Sistem menampilkan hasil beserta lokasi, tipe kerja, tanggal,
    perusahaan, dan status informasi.
4.  Pengguna membuka detail.
5.  Pengguna membuka sumber asli/tautan lamaran.

### Journey B --- Menyimpan lowongan

1.  Pengguna login.
2.  Pengguna menekan tombol Simpan.
3.  Sistem menyimpan relasi user--job secara idempotent.
4.  Lowongan muncul pada halaman Tersimpan.
5.  Pengguna dapat menghapusnya kapan saja.

### Journey C --- Melacak lamaran

1.  Pengguna membuka detail lowongan atau halaman Tersimpan.
2.  Pengguna memilih "Catat lamaran".
3.  Pengguna mengisi tanggal dan status awal.
4.  Pengguna memperbarui status ketika ada perkembangan.
5.  Sistem menyimpan riwayat perubahan status.

### Journey D --- Admin mengimpor lowongan

1.  Admin memilih sumber yang telah disetujui.
2.  Admin mengunggah CSV atau menjalankan konektor sumber.
3.  Sistem memvalidasi format dan menampilkan preview.
4.  Worker menormalisasi data.
5.  Sistem mencari kandidat duplikasi.
6.  Admin meninjau konflik/duplikasi.
7.  Lowongan yang lolos masuk ke katalog dengan sumber dan waktu impor.

## 7. Functional Requirements

  -----------------------------------------------------------------------
  ID                      Requirement             Prioritas
  ----------------------- ----------------------- -----------------------
  FR-01                   Pengunjung dapat        Must
                          mencari lowongan        
                          berdasarkan kata kunci  

  FR-02                   Pengunjung dapat        Must
                          memfilter dan           
                          mengurutkan hasil       

  FR-03                   Detail lowongan         Must
                          menampilkan sumber dan  
                          timestamp penting       

  FR-04                   Pengguna dapat          Must
                          registrasi dan login    

  FR-05                   Pengguna dapat          Must
                          menyimpan lowongan      

  FR-06                   Pengguna dapat membuat  Must
                          dan memperbarui         
                          application tracker     

  FR-07                   Admin dapat membuat,    Must
                          mengubah, dan menutup   
                          lowongan                

  FR-08                   Admin dapat mengimpor   Must
                          CSV dengan validasi dan 
                          preview                 

  FR-09                   Sistem dapat            Must
                          mengidentifikasi        
                          kandidat duplikasi      

  FR-10                   Sistem menyimpan audit  Must
                          log untuk tindakan      
                          admin                   

  FR-11                   Worker dapat            Should
                          menjalankan pemeriksaan 
                          status terjadwal        

  FR-12                   Pengguna dapat mengatur Could
                          alert lowongan          

  FR-13                   Employer dapat          Could
                          mengajukan lowongan     
  -----------------------------------------------------------------------

## 8. Aturan Bisnis dan Kualitas Data

### Status lowongan

-   `DRAFT`: belum dipublikasikan.
-   `PENDING_REVIEW`: menunggu moderasi.
-   `ACTIVE`: dapat ditemukan dan dilamar.
-   `EXPIRED`: melewati deadline yang diketahui.
-   `CLOSED`: perusahaan/sumber menyatakan lowongan ditutup.
-   `REJECTED`: ditolak moderator.
-   `ARCHIVED`: disembunyikan dari hasil utama, tetapi tetap tersimpan.

Jangan menganggap lowongan aktif hanya karena deadline belum lewat.
Status aktif perlu didukung sumber atau pemeriksaan yang masih segar.
Tampilkan label seperti **"Terakhir diperiksa 2 hari lalu"**, bukan
menjanjikan validitas yang tidak diketahui.

### Sumber dan atribusi

-   Setiap lowongan harus memiliki minimal satu `JobSource`.
-   Simpan URL sumber asli, nama sumber, waktu ditemukan, waktu terakhir
    diperiksa, dan metode pengambilan.
-   Jangan menghapus atribusi sumber.
-   Gunakan API resmi, feed, submission employer, impor manual, atau
    sumber yang secara eksplisit mengizinkan pengambilan data.
-   Hormati terms of service, robots policy, rate limits, privasi, dan
    hak cipta.
-   Simpan hanya data yang diperlukan dan tampilkan ringkasan/tautan,
    bukan menyalin konten yang tidak diizinkan.

### Deduplikasi

-   Normalisasi nama perusahaan, judul, lokasi, dan URL.
-   Gunakan canonical URL dan external ID jika tersedia.
-   Buat fingerprint dari kombinasi field yang dinormalisasi.
-   Untuk kandidat yang mirip, gunakan similarity score dan antrean
    review admin.
-   Jangan otomatis menggabungkan dua lowongan hanya berdasarkan
    kemiripan judul.

## 9. Non-Functional Requirements

-   **Security:** password hashing yang aman, authorization server-side,
    rate limiting, secure cookies, input validation, CSRF protection
    sesuai mekanisme auth, dan secret di environment variables.
-   **Privacy:** pengguna hanya dapat mengakses saved jobs dan tracker
    miliknya sendiri.
-   **Reliability:** pekerjaan asynchronous memiliki retry terbatas,
    backoff, dan dead-letter handling.
-   **Performance:** pagination wajib; index untuk field filter; hindari
    N+1 query.
-   **Observability:** structured logs, request ID, worker failure logs,
    health/readiness endpoint.
-   **Accessibility:** navigasi keyboard, focus state, kontras teks,
    label form, dan semantic HTML.
-   **Maintainability:** modul domain terpisah, linting, formatting,
    migrations, dan API contract.
-   **Backup:** jadwalkan backup database dan uji prosedur restore.

## 10. Arsitektur Teknis

### Keputusan arsitektur

Mulai dengan **modular monolith**: - Lebih sederhana untuk satu
developer. - Transaksi lintas modul tetap mudah dikelola. - Domain tetap
dipisah agar nantinya dapat diekstrak jika skala membutuhkannya. -
Worker menjadi proses terpisah untuk ingestion, deduplication, dan
re-check.

### Komponen

1.  Next.js web application --- public pages, account, dashboard, admin
    UI.
2.  NestJS API --- authentication, authorization, domain logic, REST
    API.
3.  PostgreSQL --- sumber data utama.
4.  Redis + BullMQ --- queue dan scheduled jobs.
5.  Worker process --- import, normalize, deduplicate, status checks,
    notifications.
6.  Object storage --- hanya jika nantinya diperlukan untuk file/logo;
    gunakan provider S3-compatible.
7.  Reverse proxy --- Nginx/Caddy di VPS.
8.  CI/CD --- GitHub Actions untuk lint, test, build, dan deploy.

### Diagram tingkat tinggi

``` mermaid
flowchart LR
    U[Browser / User] --> WEB[Next.js Web]
    WEB --> API[NestJS API]
    API --> DB[(PostgreSQL)]
    API --> REDIS[(Redis)]
    REDIS --> W[Background Workers]
    W --> DB
    W --> SRC[Approved Sources / CSV / Partner API]
    API --> OBS[Logs & Metrics]
    W --> OBS
```

### Struktur repository yang disarankan

``` text
pejuanglokal/
├── apps/
│   ├── web/                 # Next.js
│   ├── api/                 # NestJS
│   └── worker/              # BullMQ processors
├── packages/
│   ├── contracts/           # DTO/schema shared
│   ├── config/              # Shared lint/tsconfig
│   └── utils/
├── infra/
│   ├── docker/
│   └── nginx/
├── docs/
│   ├── PRD.md
│   ├── DESIGN.md
│   ├── ARCHITECTURE.md
│   └── API.md
├── docker-compose.yml
└── README.md
```

Untuk tahap pertama, monorepo boleh dibuat lebih sederhana. Jangan
membuat package abstraksi sebelum ada kebutuhan nyata.

## 11. Domain Model Awal

Entitas inti: - `User` - `UserProfile` - `Company` - `CompanyLocation` -
`Job` - `JobSource` - `JobCategory` - `JobSkill` - `SavedJob` -
`Application` - `ApplicationEvent` - `ImportBatch` -
`DuplicateCandidate` - `AuditLog` - `NotificationPreference`

Relasi utama: - Company memiliki banyak Job. - Job memiliki satu Company
dan dapat memiliki banyak JobSource. - User dapat menyimpan banyak Job
melalui SavedJob. - User dapat membuat banyak Application. - Application
memiliki banyak ApplicationEvent. - ImportBatch menghasilkan banyak
record import dan kandidat duplikasi.

Catatan: ERD final dibuat setelah field dan constraint disepakati.
Gunakan UUID untuk ID publik, unique constraint untuk email dan relasi
saved job, serta foreign key yang eksplisit.

## 12. API Surface Awal

Prefix: `/api/v1`

### Public

-   `GET /jobs`
-   `GET /jobs/:slug`
-   `GET /locations`
-   `GET /categories`
-   `GET /companies/:slug`

### Authentication & profile

-   `POST /auth/register`
-   `POST /auth/login`
-   `POST /auth/logout`
-   `GET /me`
-   `PATCH /me/profile`

### Job seeker

-   `GET /me/saved-jobs`
-   `POST /me/saved-jobs`
-   `DELETE /me/saved-jobs/:jobId`
-   `GET /me/applications`
-   `POST /me/applications`
-   `PATCH /me/applications/:id`
-   `POST /me/applications/:id/events`

### Admin

-   `GET /admin/jobs`
-   `POST /admin/jobs`
-   `PATCH /admin/jobs/:id`
-   `POST /admin/jobs/:id/status`
-   `POST /admin/imports`
-   `GET /admin/imports/:id`
-   `GET /admin/duplicates`
-   `POST /admin/duplicates/:id/resolve`
-   `GET /admin/audit-logs`

Semua endpoint admin wajib memeriksa permission di backend. Filter,
sorting, dan pagination harus divalidasi menggunakan allowlist.

## 13. Testing Strategy

-   Unit test: normalizer, status transition, matching score,
    deduplication.
-   Integration test: repository, transaction, authorization, queue
    producer/consumer.
-   E2E test: search → detail → save; login → tracker; admin import →
    review → publish.
-   Security test: akses lintas user, akses lintas role, mass
    assignment, rate limit.
-   Load test: endpoint search dan worker ingestion menggunakan dataset
    sintetis.
-   Regression test: fixture lowongan dengan variasi judul, perusahaan,
    dan URL.

## 14. Roadmap Implementasi

  ------------------------------------------------------------------------
  Fase                                        Durasi Deliverable
  --------------------- ---------------------------- ---------------------
  Discovery & design                        Minggu 1 User flow, schema
                                                     awal, wireframe, API
                                                     contract

  Foundation                                Minggu 2 Repo, auth, database,
                                                     CI

  Job discovery                             Minggu 3 Listing, search,
                                                     filter, detail

  User workspace                            Minggu 4 Saved jobs,
                                                     application tracker

  Admin & ingestion                         Minggu 5 Admin CRUD, CSV
                                                     import, validation

  Processing                                Minggu 6 Queue, normalization,
                                                     deduplication, audit

  Quality & deployment                      Minggu 7 Tests, security
                                                     review, Docker,
                                                     staging

  Portfolio polish                          Minggu 8 Production demo,
                                                     docs, video, case
                                                     study
  ------------------------------------------------------------------------

## 15. Risiko dan Mitigasi

  -----------------------------------------------------------------------
  Risiko                              Mitigasi
  ----------------------------------- -----------------------------------
  Sumber lowongan tidak mengizinkan   Prioritaskan API/feed resmi,
  scraping                            partner submission, dan impor
                                      manual

  Data lowongan cepat kedaluwarsa     Simpan `last_checked_at`, tampilkan
                                      freshness, buat proses re-check

  False positive deduplication        Gunakan candidate review, jangan
                                      auto-merge secara agresif

  Scope terlalu besar                 Kunci MVP; AI matching dan employer
                                      portal ditunda

  Queue gagal atau job berulang       Idempotency key, retry policy,
                                      dead-letter queue

  Kebocoran data antar pengguna       Authorization per resource dan
                                      automated isolation tests
  -----------------------------------------------------------------------

## 16. Definition of Done

Sebuah fitur dinyatakan selesai jika: - Acceptance criteria terpenuhi. -
Validasi dan error handling tersedia. - Authorization diuji. -
Unit/integration test yang relevan lulus. - Loading, empty, dan error
state tersedia untuk UI. - Dokumentasi API diperbarui. - Tidak ada
secret di repository. - Perubahan melewati CI. - Fitur dapat diuji di
staging.

## 17. Keputusan yang Masih Terbuka

1.  Apakah MVP hanya fokus Jember Raya atau langsung beberapa kota di
    Tapal Kuda?
2.  Apakah lowongan employer-submitted masuk MVP atau setelah katalog
    stabil?
3.  Sumber lowongan mana yang secara eksplisit mengizinkan integrasi?
4.  Apakah autentikasi menggunakan session cookie atau token?
5.  Apakah pencarian awal cukup dengan PostgreSQL FTS atau perlu search
    engine terpisah kelak?

**Prinsip produk:** utamakan lowongan yang informasinya jelas dan dapat
ditelusuri daripada jumlah lowongan yang besar tetapi tidak terpercaya.
