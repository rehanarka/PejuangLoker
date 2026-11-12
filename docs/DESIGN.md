# PejuangLokal --- Design System & UX Specification

**Versi:** 1.0\
**Status:** Design direction untuk MVP\
**Referensi visual:** Screenshot Dribbble "LuckyJob --- Job Search
Platform" yang diberikan pengguna.\
**Dokumen terkait:** `PRD.md`

------------------------------------------------------------------------

## 1. Design Intent

PejuangLokal mengambil inspirasi dari struktur dan nuansa visual referensi
LuckyJob: - Header gelap yang kontras dengan area konten terang. - Bar
pencarian/filter yang menonjol. - Sidebar filter di desktop. - Kartu
lowongan dengan aksen warna pastel. - Sudut membulat, garis pembatas
halus, dan tampilan yang terasa ringan. - Informasi pekerjaan
diprioritaskan daripada dekorasi.

**Penting:** referensi digunakan sebagai arahan visual, bukan untuk
menyalin identitas, logo, teks, komposisi pixel-perfect, atau aset milik
desain asal. PejuangLokal harus punya identitas, layout responsif, dan
sistem komponen sendiri.

### Karakter produk

-   Friendly, approachable, profesional.
-   Lokal dan mudah dipahami.
-   Tidak terasa seperti portal korporat yang kaku.
-   Informasi padat tetapi mudah dipindai.
-   Trust-first: sumber, tanggal, dan status lowongan terlihat jelas.

## 2. Visual Direction

### Layout utama desktop

PejuangLokal menggunakan **app shell dengan sidebar navigasi vertikal di kiri**, mengikuti pola navigasi pada screenshot dashboard SchoolTech yang diberikan pengguna. Referensi Dribbble LuckyJob tetap menjadi acuan untuk gaya kartu lowongan, filter pencarian, dan aksen pastel di area konten.

```text
┌───────────────────┬────────────────────────────────────────────────────┐
│ LOGO PEJUANGLOKAL   │ Topbar: menu toggle       tema   notifikasi   profil│
├───────────────────┼────────────────────────────────────────────────────┤
│ ▣ Dashboard       │ Breadcrumb / page tab                              │
│                   ├────────────────────────────────────────────────────┤
│ DISCOVER          │ Cari posisi / perusahaan    Lokasi   Tipe kerja    │
│  Cari Lowongan    │                                                    │
│  Perusahaan       │ Lowongan untukmu                    Urutkan: Terbaru│
│                   │ ┌──────────┐ ┌──────────┐ ┌──────────┐             │
│ MY CAREER         │ │ Job Card │ │ Job Card │ │ Job Card │             │
│  Tersimpan        │ └──────────┘ └──────────┘ └──────────┘             │
│  Lamaran Saya     │ ┌──────────┐ ┌──────────┐ ┌──────────┐             │
│  Profil           │ │ Job Card │ │ Job Card │ │ Job Card │             │
│                   │ └──────────┘ └──────────┘ └──────────┘             │
│ ADMIN (role only) │                                                    │
│  Kelola Lowongan  │                                                    │
│  Import Data      │                                                    │
│  Review Duplikat  │                                                    │
│  Audit Log        │                                                    │
├───────────────────┼────────────────────────────────────────────────────┤
│ Bantuan   Keluar  │ Footer / pagination                                │
└───────────────────┴────────────────────────────────────────────────────┘
```

### Sidebar navigation — spesifikasi utama

**Bentuk dan perilaku**
- Sidebar berada di sisi kiri dan membentang setinggi viewport.
- Lebar expanded sekitar 248–264 px; versi collapsed sekitar 68–76 px.
- Background putih atau off-white, dipisahkan dari konten dengan border kanan tipis.
- Area logo berada di bagian atas, tinggi sekitar 64–72 px.
- Sidebar dapat di-collapse melalui tombol hamburger di topbar.
- Saat collapsed, tampilkan ikon saja dan tooltip/accessible label.
- Pada layar mobile, sidebar berubah menjadi drawer yang menutupi sebagian area konten; gunakan overlay dan tombol close.
- Sidebar desktop dapat memiliki scroll sendiri jika item navigasi melebihi tinggi layar.
- Bagian bawah dapat menampung Bantuan dan Keluar; jangan membuatnya menutupi item navigasi saat tinggi layar pendek.

**Gaya visual yang diambil dari screenshot SchoolTech**
- Navigasi sederhana dengan ikon outline di kiri dan label di kanan.
- Item aktif memakai bidang biru yang jelas, teks/ikon putih, dan radius kecil.
- Item hover memakai tint biru muda atau abu-abu lembut.
- Menu dikelompokkan dengan section label kecil seperti `DISCOVER`, `MY CAREER`, dan `ADMIN`.
- Item yang memiliki submenu menampilkan chevron dan dapat expand/collapse.
- Jarak antaritem rapat tetapi tetap nyaman untuk target klik.
- Hindari terlalu banyak card atau border di dalam sidebar; gunakan hirarki melalui spacing, section label, dan active state.

**Navigasi PejuangLokal**
- `Dashboard` — ringkasan aktivitas pencari kerja.
- `Cari Lowongan` — halaman utama discovery.
- `Perusahaan` — direktori perusahaan.
- `Tersimpan` — lowongan yang di-bookmark.
- `Lamaran Saya` — application tracker.
- `Profil` — informasi kandidat dan preferensi.
- `Kelola Lowongan` — admin/employer sesuai permission.
- `Import Data` — admin.
- `Review Duplikat` — admin.
- `Audit Log` — admin.

Menu admin hanya dirender untuk role/permission yang sesuai. Menyembunyikan menu di frontend bukan pengganti authorization di backend.

### Topbar dan page header

- Topbar berada di atas area konten, sejajar dengan bagian logo/sidebar.
- Memuat tombol collapse sidebar, breadcrumb/page tabs bila dibutuhkan, notifikasi, toggle tema, dan avatar/profile menu.
- Jangan meniru tab system SchoolTech secara literal jika tidak dibutuhkan; satu breadcrumb sederhana lebih ringan untuk MVP.
- Judul halaman dan aksi utama berada dalam page header di bawah topbar.
- Konten utama memiliki max-width yang nyaman dan padding konsisten.

### Layout mobile


-   Header ringkas dengan logo dan tombol menu/profile.
-   Search field menjadi elemen pertama.
-   Filter dibuka melalui bottom sheet atau drawer.
-   Daftar lowongan satu kolom.
-   Job card menampilkan judul, perusahaan, lokasi, tipe kerja, tanggal,
    dan status.
-   Tombol simpan mudah dijangkau.
-   Detail lowongan memakai layout satu kolom dengan CTA yang jelas.

## 3. Design Tokens

Gunakan CSS variables agar konsisten dan mudah diubah.

``` css
:root {
  /* Brand */
  --color-brand-950: #171717;
  --color-brand-900: #202124;
  --color-brand-700: #315D72;
  --color-brand-500: #4C91B5;
  --color-brand-300: #A8D9EF;

  /* Surfaces */
  --color-page: #F5F6F8;
  --color-surface: #FFFFFF;
  --color-surface-muted: #F0F2F4;
  --color-border: #E4E7EB;

  /* Text */
  --color-text-primary: #202124;
  --color-text-secondary: #6B7280;
  --color-text-inverse: #FFFFFF;

  /* Semantic */
  --color-success: #267A55;
  --color-warning: #A66A16;
  --color-danger: #B54747;
  --color-info: #356F9B;

  /* Pastel card accents */
  --color-card-peach: #FBE2D3;
  --color-card-mint: #D9F1E9;
  --color-card-lilac: #E9E2F8;
  --color-card-blue: #DCEEF7;
  --color-card-pink: #F7E0EF;

  /* Shape */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 18px;
  --radius-xl: 24px;
  --radius-pill: 999px;

  /* Elevation */
  --shadow-card: 0 2px 10px rgb(20 30 40 / 5%);
  --shadow-popover: 0 12px 32px rgb(20 30 40 / 12%);

  /* Layout */
  --container-max: 1440px;
  --sidebar-width: 240px;
  --header-height: 72px;
}
```

Pastel adalah aksen, bukan background untuk seluruh halaman. Pastikan
teks di atas pastel memiliki kontras memadai. Jangan menggunakan warna
kartu sebagai satu-satunya penanda status.

## 4. Typography

Rekomendasi: - **Inter** atau **Plus Jakarta Sans** untuk seluruh UI. -
Heading: 600--700. - Body: 400--500. - Metadata: 400, ukuran lebih kecil
tetapi tetap terbaca. - Hindari terlalu banyak variasi font weight.

Skala: - Display: 36--44 px desktop. - H1: 30--36 px. - H2: 24--28 px. -
H3: 18--20 px. - Body: 14--16 px. - Metadata: 12--13 px.

## 5. Core Components

### 5.1 App Header

Elemen: - Logo PejuangLokal. - Navigasi: Cari Kerja, Tersimpan, Lamaran. -
CTA untuk login/daftar jika Guest. - Menu profil jika sudah login.

Perilaku: - Sticky pada desktop bila tidak mengganggu. - Mobile
menggunakan menu ringkas. - Active navigation memiliki indikator
jelas. - Header gelap dapat dipakai sebagai interpretasi referensi;
pastikan kontras AA.

### 5.2 Search Bar

Field: - Kata kunci: posisi, skill, atau perusahaan. - Lokasi:
kota/kabupaten. - Tipe kerja: onsite, hybrid, remote. - Tombol Cari.

Perilaku: - Enter menjalankan pencarian. - Query tercermin di URL agar
dapat dibagikan dan browser back/forward bekerja. - Filter tidak boleh
menghilangkan query yang sudah dipilih. - Tampilkan clear/reset filter.

### 5.3 Search Filters

Filter: - Lokasi. - Kategori/role. - Tipe kerja. - Tipe pekerjaan:
full-time, part-time, contract, internship, freelance. - Tingkat
pengalaman. - Rentang gaji (opsional; hanya bila sumber menyediakan
data). - Tanggal dipublikasikan. - Status sumber/freshness bila relevan.

Perilaku: - Desktop: sidebar tetap terlihat di sisi kiri. - Mobile:
drawer/bottom sheet. - Jumlah filter aktif ditampilkan. - Tombol "Reset
filter". - Filter diterapkan melalui query string.

### 5.4 Job Card

Informasi minimum: - Logo perusahaan atau fallback monogram. - Judul
posisi. - Nama perusahaan. - Lokasi. - Tipe kerja dan tipe pekerjaan. -
Rentang gaji jika tersedia. - Tanggal publikasi. - Label status
informasi, misalnya "Diperiksa 1 hari lalu". - Tombol simpan.

Variasi: - Default: surface putih dengan border. - Featured: aksen
pastel lembut, bukan warna penuh yang terlalu kuat. - Saved: ikon
bookmark aktif. - Expired/closed: tidak ditampilkan sebagai lowongan
aktif; bila dibuka dari riwayat, beri status yang jelas.

Jangan menampilkan gaji, tanggal, atau benefit yang tidak tersedia dari
sumber. Gunakan label "Tidak dicantumkan" atau hilangkan field.

### 5.5 Job Detail

Urutan informasi: 1. Breadcrumb. 2. Judul posisi dan perusahaan. 3.
Lokasi, work mode, employment type. 4. CTA "Lihat sumber / Lamar". 5.
Deskripsi. 6. Persyaratan dan kualifikasi. 7. Informasi perusahaan. 8.
Sumber asli dan waktu terakhir diperiksa. 9. Lowongan serupa.

CTA lamaran mengarah ke sumber resmi atau URL lamaran yang disediakan.
Jangan membuat form lamaran internal seolah-olah terhubung ke perusahaan
bila tidak ada integrasi.

### 5.6 Status Badge

Contoh: - Aktif: hijau lembut. - Perlu diperiksa: amber. -
Ditutup/kedaluwarsa: abu-abu. - Menunggu moderasi: biru.

Status harus selalu disertai teks; jangan hanya mengandalkan warna.

### 5.7 Application Tracker

-   Tampilan list pada mobile.
-   Kanban opsional pada desktop.
-   Kolom status: Interested, Applied, Assessment, Interview, Offer,
    Rejected, Withdrawn.
-   Setiap kartu menampilkan posisi, perusahaan, tanggal update, dan
    catatan ringkas.
-   Drag-and-drop bukan prioritas MVP; sediakan menu perubahan status
    yang aksesibel.

### 5.8 Admin Dashboard

-   Sidebar admin.
-   Overview: jumlah lowongan, pending review, expired, import failures.
-   Tabel lowongan dengan filter dan bulk actions.
-   Import CSV dengan preview dan validasi baris.
-   Duplicate review dengan dua record berdampingan.
-   Audit log dengan actor, action, timestamp, dan entity.

## 6. Page Inventory

  Page                    Route                 Audience
  ----------------------- --------------------- ------------
  Landing / Job Search    `/jobs`               Public
  Job Detail              `/jobs/[slug]`        Public
  Company Detail          `/companies/[slug]`   Public
  Login                   `/login`              Public
  Register                `/register`           Public
  Saved Jobs              `/saved`              Job seeker
  Application Tracker     `/applications`       Job seeker
  Profile & Preferences   `/settings/profile`   Job seeker
  Admin Overview          `/admin`              Admin
  Job Management          `/admin/jobs`         Admin
  Import Center           `/admin/imports`      Admin
  Duplicate Review        `/admin/duplicates`   Admin
  Audit Log               `/admin/audit-logs`   Admin

## 7. Responsive Breakpoints

-   Mobile: \< 640 px.
-   Tablet: 640--1023 px.
-   Desktop: ≥ 1024 px.
-   Wide: ≥ 1440 px.

Rules: - Grid: 1 kolom mobile, 2 kolom tablet, 2--3 kolom desktop sesuai
lebar konten. - Sidebar filter menjadi drawer pada mobile. - Search bar
menumpuk vertikal pada layar kecil. - Tabel admin memiliki horizontal
overflow atau berubah menjadi list cards. - Hindari fixed width pada
card dan modal.

## 8. Interaction & Feedback

Setiap halaman harus memiliki: - Loading skeleton. - Empty state dengan
tindakan berikutnya. - Error state dengan retry. - Success feedback
untuk save/update. - Disabled/loading state pada tombol saat request
berjalan. - Confirmation dialog untuk tindakan destruktif. - Toast tidak
boleh menjadi satu-satunya tempat menampilkan error penting.

Contoh empty state: - "Belum ada lowongan yang cocok. Coba ubah kata
kunci atau hapus beberapa filter." - "Kamu belum menyimpan lowongan." -
"Belum ada lamaran yang dicatat."

## 9. Accessibility

-   Target WCAG 2.2 AA sejauh memungkinkan.
-   Kontras teks normal minimal 4.5:1.
-   Semua kontrol dapat dioperasikan dengan keyboard.
-   Focus ring terlihat.
-   Input memiliki label yang jelas.
-   Ikon-only button memiliki accessible name.
-   Jangan mengandalkan warna saja.
-   Modal mengelola focus dan dapat ditutup dengan Escape bila sesuai.
-   Gunakan semantic heading dan landmark.

## 10. UX Content / Microcopy

Gunakan Bahasa Indonesia yang natural dan konsisten: - "Cari lowongan" -
"Lokasi kerja" - "Tipe pekerjaan" - "Simpan lowongan" - "Lihat sumber" -
"Terakhir diperiksa" - "Tenggat lamaran" - "Catat lamaran" - "Perbarui
status"

Hindari klaim "terverifikasi" jika yang dilakukan hanya mengambil data
dari sebuah sumber. Bedakan: - **Sumber tercatat:** URL sumber
diketahui. - **Diperiksa:** sistem/admin mengecek pada timestamp
tertentu. - **Dikonfirmasi perusahaan:** ada konfirmasi langsung dari
pihak perusahaan.

## 11. Frontend Implementation Guidance

Komponen yang disarankan:

``` text
src/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── (candidate)/
│   └── admin/
├── components/
│   ├── layout/
│   ├── navigation/
│   ├── search/
│   ├── filters/
│   ├── jobs/
│   ├── tracker/
│   └── feedback/
├── features/
│   ├── jobs/
│   ├── saved-jobs/
│   ├── applications/
│   ├── profile/
│   └── admin/
├── lib/
│   ├── api/
│   ├── auth/
│   └── utils/
└── styles/
    └── tokens.css
```

Guidelines: - Gunakan TypeScript strict mode. - Gunakan schema
validation (misalnya Zod) untuk form dan query. - Pisahkan server state
dan UI state. - URL adalah sumber kebenaran untuk search/filter yang
bisa dibagikan. - Jangan menaruh seluruh business logic di komponen
UI. - Gunakan reusable components, tetapi hindari abstraksi
berlebihan. - Gunakan optimistic update hanya untuk aksi yang aman dan
mudah di-rollback.

## 12. Design Acceptance Checklist

-   [ ] Job search terlihat jelas saat halaman dibuka.
-   [ ] Filter desktop dan mobile berfungsi.
-   [ ] URL mempertahankan query dan filter.
-   [ ] Job card menampilkan informasi minimum dan freshness.
-   [ ] Tidak ada informasi lowongan yang dikarang.
-   [ ] Detail lowongan menampilkan sumber asli.
-   [ ] Saved state konsisten setelah refresh.
-   [ ] Application tracker privat per user.
-   [ ] Admin import memiliki preview dan error per baris.
-   [ ] Semua halaman memiliki loading, empty, dan error state.
-   [ ] Layout berfungsi pada 360 px, tablet, dan desktop.
-   [ ] Keyboard navigation dan focus state diuji.

## 13. Sidebar Reference Mapping — SchoolTech Screenshot

Screenshot dashboard SchoolTech menjadi referensi khusus untuk pola navigasi aplikasi:
- Logo/brand di area kiri atas.
- Sidebar vertikal dengan ikon outline dan label.
- Active item berwarna biru dengan kontras tinggi.
- Hover/selected group menggunakan tint biru muda.
- Item submenu menggunakan chevron.
- Sidebar memiliki scroll independen.
- Topbar konten memiliki tombol collapse dan area akun di kanan.

Adaptasi PejuangLokal:
- Gunakan warna brand PejuangLokal (biru teal) sebagai active state, bukan menyalin warna/branding SchoolTech secara persis.
- Ganti seluruh menu sekolah dengan kelompok navigasi pencari kerja dan admin PejuangLokal.
- Jangan menampilkan menu admin untuk pencari kerja biasa.
- Pertahankan layout sederhana dan padat; area konten utama tetap memakai job cards pastel dari referensi LuckyJob.
- Pada mobile, ubah sidebar menjadi drawer; jangan memaksakan sidebar desktop yang menyempitkan konten.

## 14. Referensi Visual LuckyJob — Job Discovery



Screenshot LuckyJob dari Dribbble menjadi referensi untuk: - Header
gelap dan navigasi sederhana. - Search/filter bar yang dominan. -
Sidebar filter di desktop. - Grid kartu lowongan. - Penggunaan warna
pastel sebagai aksen. - Border tipis dan radius yang ramah.

Adaptasi untuk PejuangLokal: - Ganti identitas LuckyJob dengan brand
PejuangLokal. - Gunakan Bahasa Indonesia. - Tampilkan sumber dan waktu
pemeriksaan lowongan sebagai elemen trust yang lebih menonjol. - Jangan
mengadopsi tanggal, perusahaan, logo, atau data contoh dari
screenshot. - Buat komposisi responsif sendiri; pada mobile,
prioritaskan pencarian dan daftar satu kolom.

------------------------------------------------------------------------

**Design principle:** tampilan boleh ramah dan playful, tetapi
kepercayaan dibangun melalui data yang transparan, interaksi yang
konsisten, dan aksesibilitas.
