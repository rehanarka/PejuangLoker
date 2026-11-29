# Design Reference — Landing Page PejuangLoker

**Status:** Referensi desain untuk rombak seluruh halaman  
**Sumber implementasi:** `apps/web/src/app/page.tsx`, `components/landing/landing-nav.tsx`, `components/landing/motion.tsx`, `components/layout/logo.tsx`, `app/globals.css`  
**Stack visual:** Next.js 16, Tailwind CSS v4, Framer Motion 14

---

## 1. Prinsip Desain

Landing page memakai scope `.light-scope` sehingga selalu tampil terang, apa pun tema aplikasi. Halaman auth memakai `.auth-light` dengan aturan token yang sama.

Landing page PejuangLoker harus terasa:

- **Ringan dan lapang** — banyak ruang kosong, tidak penuh card.
- **Friendly tapi profesional** — membulat, lembut, tidak korporat kaku.
- **Trust-first** — sumber lowongan, tanggal, dan status adalah bagian dari desain.
- **Full-bleed hero** — hero memenuhi layar, bukan card mengambang di tengah.
- **Transisi memudar** — batas antar-section tidak memakai garis hitam keras; warna hero memudar ke background halaman.
- **Motion secukupnya** — animasi halus dan idle, bukan efek berlebihan.

Hal yang **tidak boleh**:

- Rating/review palsu, logo perusahaan palsu, statistik karangan.
- Klaim “terverifikasi” tanpa dasar.
- Hero berbentuk kotak dengan border/rounded besar di dalam halaman.
- Garis pemisah hitam tebal antar-section.
- Menu navbar yang penuh semua tautan; hanya menu inti.

---

## 2. Design Tokens

### Brand

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `brand-950` | `#171717` | teks utama, CTA gelap, panel CTA |
| `brand-900` | `#202124` | hover CTA gelap, teks |
| `brand-700` | `#315D72` | aksen teks, eyebrow, logo “Loker” |
| `brand-500` | `#4C91B5` | chip hero, ikon aksen |
| `brand-300` | `#A8D9EF` | glow, aksen lembut |

### Surface & netral

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| Page | `#F7F8FA` | background landing |
| Surface | `#FFFFFF` | card, panel, pill nav |
| Border | `rgba(0,0,0,0.05–0.07)` | card, pill, chip |
| Text muted | `rgba(23,23,23,0.55–0.60)` | body, metadata |
| Text soft | `rgba(23,23,23,0.20–0.35)` | referensi sumber, label kecil |
| Orange | `#F97316` | badge “Indonesia” |
| Dot grid | `rgba(49,93,114,0.18)` | pattern hero |

Pastel aksen:

| Token | Hex |
| --- | --- |
| peach | `#FBE2D3` |
| mint | `#D9F1E9` |
| lilac | `#E9E2F8` |
| blue | `#DCEEF7` |
| pink | `#F7E0EF` |

### Radius

`12px` (small) · `14–16px` (card/chip) · `24px` (panel) · `28–36px` (CTA band) · `999px` (pill)

### Shadow

| Nama | Nilai |
| --- | --- |
| card | `0 1px 2px rgba(16,36,46,0.03)` |
| popover | `0 10px 30px rgba(16,36,46,0.10)` |
| nav pill | `0 10px 30px rgba(16,36,46,0.10)` |
| CTA gelap | `0 15px 30px rgba(23,23,23,0.15)` |

### Layout

- Max content: **1200px**
- Navbar height: **72px** (desktop), fixed floating pill
- Section vertical rhythm: **80px** (`pt-20`)
- Page horizontal padding: **16px mobile / 24px desktop**
- Hero: **`min-h-svh`**, full width

---

## 3. Typography

Font: **Plus Jakarta Sans** (variable `--font-sans`).

| Peran | Ukuran | Weight | Catatan |
| --- | --- | --- | --- |
| Hero H1 | 2.35rem → 5xl → 4.1rem | 800 | tracking `-0.035em`, `text-balance`, max-w-4xl |
| Section H2 | 1.875rem → 2.25rem | 700 | tracking tight, `text-balance` |
| Card title | 1.125rem | 600 | — |
| Body | 0.875–1rem | 400 | muted 55–60% |
| Eyebrow | 0.75rem | 600 | uppercase, tracking `.16em`, brand-700 |
| Micro label | 0.625–0.6875rem | 600 | uppercase, tracking `.2em`, soft |
| Tombol | 0.875rem | 600 | — |

---

## 4. Floating Pill Navbar

### Bentuk

- Fixed di atas tengah: `fixed inset-x-0 top-4 z-50 flex justify-center px-4`
- Pill: `rounded-full border border-black/[0.07] bg-white/85 p-1.5 shadow-[0_10px_30px_rgba(16,36,46,0.10)] backdrop-blur-xl`

### Collapsed (default)

Hanya menampilkan:

1. Ikon briefcase dalam kotak gradient `brand-500 → brand-700` (32px).
2. Wordmark **PejuangLoker** (Pejuang gelap, Loker brand).
3. Chevron bawah kecil.

Ikon memiliki idle wiggle: `rotate [0,-5,0,5,0]`, durasi 7s, `repeatDelay: 2`.

### Expanded (setelah diklik)

Desktop: satu baris horizontal.

- Logo (link ke `/`)
- **Cari Lowongan**
- **Perusahaan**
- **Masuk** / **Daftar** (atau avatar + **Dashboard**)
- Tombol tutup chevron

Mobile: panel vertikal, link dan tombol full-width.

**Menu sengaja hanya 2 tautan inti.** Jangan tambahkan “Mengapa Kami”, “Cara Kerja”, atau semua halaman ke navbar.

### Perilaku

- **Default saat landing dimuat: expanded.**
- Scroll turun melewati ±48px → otomatis collapse ke logo saja.
- Kembali ke atas (≤8px) → otomatis expand lagi.
- Klik pill → expand.
- Klik link → collapse lalu navigasi.
- Klik di luar pill → collapse.
- `Escape` → collapse.
- Animasi buka/tutup: Framer Motion `layout`, spring `stiffness: 320`, `damping: 30`.
- Konten expanded fade-in.
- `prefers-reduced-motion` → tanpa animasi.
- Logout dari area mana pun → redirect ke landing page `/`.

---

## 5. Hero (Full-Bleed)

### Struktur

```text
<section min-h-svh, full width, overflow-hidden>
  dot pattern
  decorative rings (2)
  floating blobs (2)
  sparkles (3, desktop only)
  content (max-w-1200, flex-col)
    copy area (flex-1, center)
      H1
      subtitle
      CTA row
    reference strip (bottom)
</section>
```

### Background

Gradient vertikal:

```css
from-[#d9eef8] via-[#eef8fc] to-[#f7f8fa]
```

- **Tidak ada border bawah.**
- **Tidak ada garis hitam pemisah.**
- Warna berakhir tepat di background halaman agar transisi memudar.

Dekorasi:

- Dot pattern dengan opacity `0.35`, mask memudar ke bawah.
- Dua ring lingkaran di atas tengah (520px dan 360px).
- Dua blob blur: kanan bawah `bg-brand-500/10`, kiri atas `bg-brand-300/20`.
- Tiga sparkle kecil dengan opacity/scale/rotate loop.

### Headline

Contoh copy:

> Temukan [ikon briefcase] **Lowongan** [badge Indonesia] untuk Masa Depanmu

Detail:

- Teks utama `brand-950`.
- Kata “Lowongan” `brand-700`.
- Chip ikon: `size-11 → size-14 → size-16`, rounded 14–16px, `bg-brand-500`, ikon briefcase putih, shadow.
- Chip ikon **idle float**: naik-turun ±4px dan rotasi `-3° → -1°`.
- Badge **Indonesia**: rounded-full, `bg-[#f97316]`, teks uppercase 10–12px bold, shadow, idle float.
- Jangan menaruh rating bintang atau review palsu.

### Subheadline

Max `2xl`, warna `brand-950/60`, 14–16px:

> Cari kerja dari seluruh Indonesia. Setiap lowongan menampilkan sumber asli, tanggal publikasi, dan waktu pemeriksaan terakhir.

### CTA

**Primary — Cari Lowongan**

- Pill gelap `bg-brand-950`, tinggi 56px (`h-14`), padding kiri 8px, kanan 24px.
- Lingkaran ikon 40px `bg-white/10` berisi **ikon kaca pembesar (`Search`)**.
- Ikon membesar sedikit saat hover (`group-hover:scale-110`).
- Hover: naik 2px, `bg-brand-900`.
- Shadow `0 15px 30px rgba(23,23,23,0.15)`.

**Secondary — Lihat Perusahaan**

- Pill putih `h-14`, border putih, px-7, teks gelap.
- Ikon arrow kanan.
- Hover: naik 2px.

**Catatan:** Jangan gunakan ikon sparkles untuk tombol pencarian. Pencarian = kaca pembesar.

### Reference Strip

Label: **REFERENSI SUMBER** (uppercase, tracking `.2em`, soft 35%).

Item: LinkedIn, Glints, Loker.id, JobStreet.

- Teks `text-lg → text-xl`, extrabold, `brand-950/20`.
- Hover → `brand-700`.
- Ikon external link kecil, opacity 50%.
- `target="_blank"`, `rel="noopener noreferrer nofollow"`.
- Setiap item punya idle float halus (2px) dengan delay berbeda.
- Di bawahnya: catatan kecil “Sumber asli setiap lowongan selalu ditautkan di halaman detail.”
- **Center alignment** untuk label, item, dan catatan.

---

## 6. Section di Bawah Hero

### Pola header

```text
eyebrow (uppercase, brand-700)
H2 (bold, tracking tight)
body (muted)
```

Reveal saat scroll: fade + slide up 18px, durasi 0.6s.

### Value Cards — “Mengapa PejuangLoker”

- Grid 1 / 3 kolom.
- Card putih, border `black/5`, radius 16px, p-6, shadow tipis.
- Hover: naik 4px (`-translate-y-1`), border `brand-500/20`, shadow popover.
- Icon square 44px dengan background pastel; hover: rotate -3° + scale 110%.
- Judul 18px semibold, body 14px muted.
- Stagger reveal 0.08s per card.

### Steps — “Cara Kerja”

- Panel putih, radius 24px, border `black/5`, padding 24–40px.
- Grid 3 kolom.
- Nomor besar `01/02/03` warna `brand-300`, 30px extrabold.
- Ikon kecil 36px dalam kotak gelap.
- Judul 16px semibold, body 14px muted.
- Stagger reveal 0.08s.

### Category Chips

- Pill putih, border `black/7`, px-4 py-2, teks 14px medium.
- Hover: naik 2px, border `brand-500/40`, teks `brand-700`.
- Stagger reveal 0.04s per chip.

### CTA Band

- Full container max 1200, radius 24px, `bg-brand-950`, padding 48–64px, teks putih, center.
- Badge kecil: “Gratis untuk pencari kerja”, border putih/15, bg putih/5.
- H2 putih, max-w-2xl.
- Body putih/60.
- Primary: pill putih, teks gelap, ikon Search.
- Secondary: pill outline putih.
- Dua blob blur di dalam panel, idle float.

### Footer

- Max 1200, border-top `black/6`, 3 kolom (brand, Cari kerja, Akun).
- Teks muted 14px.
- Bottom line 12px: copyright + “Untuk pencari kerja di seluruh Indonesia”.

---

## 7. Motion System

Library: **Framer Motion 14**.

### Easing & durasi

```ts
const EASE = [0.22, 1, 0.36, 1];
duration = 0.6;
```

### Komponen motion

| Komponen | Efek |
| --- | --- |
| `Reveal` | Fade + slide up 18px. Mode `mount` untuk hero, `whileInView` untuk section. `once`, amount `0.2`. |
| `FloatingChip` | Idle `y: [0,-4,0]`, `rotate: [-3,-1,-3]`, 5.5s. |
| `FloatingBlob` | Idle `y` dan `x` kecil, 11–15s. |
| `Sparkle` | Idle opacity `0.15→0.9`, scale `0.8→1.15`, rotate `0→14°`, 3.4s. |
| `IdleFloat` | Idle `y` 2–3px, 4–5s, delay bertingkat. |
| Nav pill | `layout` spring 320/30. |
| Nav logo | Wiggle `rotate [0,-5,0,5,0]`, 7s, repeatDelay 2. |

### Aturan

- Semua motion wajib menghormati `useReducedMotion()`.
- Jangan animasikan width/height kecuali nav pill.
- Hindari parallax berat, autoplay video, atau animasi yang mengganggu teks.
- Idle animation harus halus: 2–4px, bukan bouncing besar.

---

## 8. Responsive

| Breakpoint | Perilaku |
| --- | --- |
| `< 640px` | Hero H1 2.35rem, CTA stacked, nav expanded vertikal full-width, cards 1 kolom, sparkles disembunyikan |
| `640–1023px` | H1 3rem, cards 2 kolom, nav mulai horizontal |
| `≥ 1024px` | H1 4.1rem, cards 3 kolom, nav pill horizontal |
| `≥ 1440px` | Konten tetap max 1200px, margin seimbang |

Target minimum: **360px** tanpa overflow horizontal.

---

## 9. Aksesibilitas

- Gunakan `header`, `nav`, `main`, `section`, `footer`.
- Setiap section punya `aria-labelledby`.
- Skip link “Lewati ke konten”.
- Pill button: `aria-label`, `aria-expanded`, close button berlabel.
- Escape dan klik luar menutup nav.
- Focus ring terlihat (`focus-visible`).
- Kontras teks minimal 4.5:1; jangan mengandalkan warna saja.
- Link eksternal: `target="_blank"` + `rel="noopener noreferrer nofollow"`.
- Hormati `prefers-reduced-motion`.

---

## 10. Aturan Konten

- Bahasa Indonesia natural.
- Jangan mengarang gaji, benefit, tanggal, rating, atau jumlah lowongan.
- Bedakan “sumber tercatat”, “diperiksa”, “dikonfirmasi perusahaan”.
- Sumber asli selalu ditautkan.
- “Referensi sumber” bukan klaim partnership; gunakan catatan bahwa sumber asli ada di detail lowongan.
- Menu navigasi hanya yang penting.

---

## 11. File Implementasi

| File | Isi |
| --- | --- |
| `apps/web/src/app/page.tsx` | Landing page, hero, section, footer |
| `apps/web/src/components/landing/landing-nav.tsx` | Floating pill navbar |
| `apps/web/src/components/landing/motion.tsx` | Reveal, FloatingChip, FloatingBlob, Sparkle, IdleFloat |
| `apps/web/src/components/layout/logo.tsx` | Logo PejuangLoker (ikon + wordmark, tanpa tagline) |
| `apps/web/src/app/globals.css` | Token warna, radius, shadow, font |
| `apps/web/package.json` | `framer-motion` |

---

## 12. Checklist Rombak Halaman Lain

- [ ] Hero full-bleed `min-h-svh`, gradient memudar ke page background.
- [ ] Tidak ada garis hitam pemisah.
- [ ] Floating pill nav: collapsed logo saja, expanded 2 menu inti.
- [ ] CTA pencarian memakai ikon kaca pembesar.
- [ ] Idle motion halus pada elemen dekoratif.
- [ ] Reveal saat scroll untuk section dan card.
- [ ] Stagger untuk daftar card/chip.
- [ ] `prefers-reduced-motion` dihormati.
- [ ] Tidak ada data/klaim palsu.
- [ ] Responsif di 360px, 768px, dan 1440px.

---

## 13. Auth Split Layout (Login & Register)

Halaman `/login` dan `/register` memakai split layout dua kolom.

- **Login:** form di kiri, panel visual di kanan.
- **Register:** kebalikannya — panel visual di kiri, form di kanan.
- Lebar grid menyesuaikan: form ±0.95fr, visual ±1.05fr.
- Split aktif mulai breakpoint `md` (≥768px). Di bawah itu hanya form.
- Halaman auth selalu **light mode** memakai wrapper `.auth-light`, apa pun tema aplikasinya.

### Struktur

```text
page background #f7f8fa, padding 12–16px
  container max-w-1400, rounded 28px, border black/6, shadow 0 20px 60px
  login    : [ form 0.95fr ] [ visual 1.05fr ]
  register : [ visual 1.05fr ] [ form 0.95fr ]
```

### Kolom Form (kiri)

- Background putih, padding 24–64px.
- Logo PejuangLoker di atas.
- Form di tengah vertikal, lebar maksimal `448px`.
- Footer kecil: copyright + “Sumber lowongan selalu ditampilkan.”
- Mobile: panel kanan disembunyikan; form tetap satu kolom.

### Panel Visual (kanan)

- Gradient `from-[#173a4d] via-brand-700 to-brand-500`.
- Margin 8px, radius 24px, overflow hidden.
- Dekorasi: dot pattern putih, dua blob blur, dua sparkle.
- Orbit icon: Search, Building2, Bookmark, BriefcaseBusiness dalam lingkaran kaca.
- Pusat: kartu mockup yang berubah mengikuti fakta.
- Kiri dan kanan kartu: tombol panah **bubble** `rounded-full` (40px), border putih/20, `bg-white/10`, backdrop blur, hover `bg-white/20`, `aria-label` sebelumnya/berikutnya.
- Bawah: eyebrow “Kenapa PejuangLoker”, judul fakta, deskripsi, dot navigasi.
- Fakta bisa diganti lewat tombol panah atau dot.

### Fakta & Visual

| Fakta | Visual |
| --- | --- |
| Sumber selalu tercatat | Card lowongan dengan baris sumber (`loker.id`) + link eksternal + status diperiksa |
| Status tidak dikarang | Card status: Aktif, terakhir diperiksa, lokasi, tenggat dekat |
| Karier tetap teratur | Card tracker: Dilamar → Interview → Offer, ikon lock, catatan privat |

- Fakta bisa diganti lewat dot navigasi.
- Transisi fakta memakai `AnimatePresence` (fade + slide 8–14px).
- Orbit icon memakai `IdleFloat`; sparkle memakai `Sparkle`.
- `prefers-reduced-motion` menonaktifkan transisi.

### File

| File | Isi |
| --- | --- |
| `apps/web/src/app/(auth)/layout.tsx` | Split shell, logo, footer |
| `apps/web/src/components/auth/showcase.tsx` | Panel fakta, visual mockup, dot navigasi |
| `apps/web/src/app/(auth)/login/*` | Form login |
| `apps/web/src/app/(auth)/register/*` | Form register |
