# PR Notes

Catatan pekerjaan yang menunggu (rekap 20 Des 2026). Sedang code freeze: belum ada kode yang diubah. Tiap poin
dibahas dengan Rahman dulu, lalu dikerjakan di `dev` (preview Vercel), dan rilis hanya setelah Rahman bilang rilis.

Status: ○ belum · ✱ sedang · ✓ selesai · ❓ butuh keputusan Rahman

**Keputusan (19 Des 2026):** semua masuk rilis **2.3.0**. TRX diganti coin lain yang ada di Coinbase. Komponen
tetap Calcsss, foundations (spacing, radius, border, motion, elevation) diambil dari Lite; font dan warna tetap
Calcsss. Poin iPhone ikut 2.3.0. Kerjaan dipecah per thread: tinggi panel/display (A1–A3), crypto (A4), iPhone (A5),
ikon + foundations (B6, B8), tooling (C) + rilis + rapikan Figma sesuai web live (terakhir).

## A. Fix (bug di production 2.2.1)

1. ○ **Tinggi display result (Standard & Scientific)**
   - Sekarang: tinggi area hitam result dinamis, ikut ukuran layar, dan jadi bug di ukuran tertentu.
   - Harusnya: tinggi fix sesuai ukuran yang sudah diset untuk tiap device (1440, 1024, 900, 768, 375).
   - Cek juga di fullscreen, karena di sana display sengaja mengambil sisa ruang (aturan 2.1.0).

2. ○ **Tinggi mode rail**
   - Mode rail vertikal (desktop/laptop) setinggi panel kalkulator dan panel riwayat.

3. ○ **Tinggi panel riwayat di mode Date**
   - Panel riwayat mengikuti tinggi panel kalkulator, sama seperti di mode lain.

4. ○ **API crypto error**
   - Sudah dicek dari sandbox: endpoint Coinbase `200`, header CORS `access-control-allow-origin: *`, jadi bukan CORS.
   - Temuan awal: **TRX (TRON) sudah tidak ada** di respons `exchange-rates` Coinbase (9 coin lain ada). Daftar
     `CRYPTO_NAMES`, guide SEO di 10 bahasa, dan pilihan tersimpan yang masih TRX perlu dicek.
   - Berikutnya: reproduksi di browser (status `error`/`stale`, isi cache `calcsss-crypto-rates`, pilihan coin
     tersimpan), baru fix. TRX diganti coin lain.

5. ○ **Nama aplikasi di iPhone (Add to Home Screen)**
   - Di Settings > iCloud > Backup muncul `com.apple.WebKit.PushBundle.<ID>`, bukan Calcsss (ikon sudah benar).
   - `manifest.ts` sudah punya `name` dan `short_name: "Calcsss"`. Cek `appleWebApp.title`
     (`apple-mobile-web-app-title`) dan `<title>`. Bisa jadi memang perilaku iOS yang tidak bisa diatur.
   - Ikut 2.3.0.

## B. Ikon: pindah ke `@liteds/icons-react`

6. ○ **Ganti `lite-icons-react` → `@liteds/icons-react`**
   - Package publik di npm (`latest` 0.0.0), tanpa token. `lite-icons-react` lama berhenti di 0.0.0.
   - Ke-24 ikon yang dipakai Calcsss ada semua di Lite Icons (Stroke + Solid).
   - Nama berubah: `XIcon` → `XStrokeIcon`, `XSolidIcon` tetap. Props `size`, `color`, `title` (tanpa `title`
     ikon otomatis `aria-hidden`).
   - `StateIcon` tetap jalan (masih dua komponen Stroke/Solid, swap pakai CSS); cukup ganti import di 12 file.
   - Update README, PRD, NOTES, CLAUDE.md dan Figma ("Foundations > Iconography") kalau ada beda gambar.
   - ❓ Ikutkan Twotone? Saran: tidak, tetap Stroke/Solid sesuai aturan state 2.1.0.

7. ○ **`@liteds/logos` (Lite Logos)**
   - Calcsss sekarang tidak menampilkan logo coin/brand, jadi belum ada yang perlu diganti.
   - Opsi: logo coin di pilihan Crypto. Tapi Lite Logos baru punya Bitcoin, Ethereum dan Cardano dari 10 coin,
     jadi belum lengkap. ❓ Lewati dulu?

8. ○ **`@liteds/css` / `@liteds/react` / `@liteds/tokens` (Lite Design System)**
   - Ini Tailwind v4 + token Lite (Manrope, biru `#1955FF`, Light/Dark). Calcsss pakai CSS Modules, dark only,
     dengan brand sendiri. Pindah ke sini = ganti tampilan total, cocoknya jadi bahan revamp v3.
   - Diputuskan: tidak pakai komponen/Tailwind Lite. Foundations Lite (spacing, radius, border, motion, elevation)
     dipakai di CSS Modules; font dan warna tetap Calcsss.

## C. Tooling, CI dan docs: samakan dengan repo `lite`

Yang ada di `lite` tapi belum ada di Calcsss:

9. ✓ **CI jalan manual saja** (`ci.yml` hanya `workflow_dispatch`), semua cek dijalankan di sandbox sebelum push
   ke `dev` dan sebelum rilis. Hemat menit Actions. Tag, IndexNow tetap otomatis.
10. ✓ **Versi GitHub Actions terbaru**: `checkout@v7`, `setup-node@v7`, `upload-artifact@v7`,
    `download-artifact@v8`; timeout e2e 45 menit.
11. ✓ **Dependabot** (`.github/dependabot.yml`): update bulanan ke `dev`, minor+patch digabung, major diabaikan
    (dikerjakan sebagai task sendiri), plus grup GitHub Actions.
12. ✓ **Tag workflow dengan input `retag`**: bisa memindahkan tag `vX.Y.Z` ke commit rilis terbarunya dari sesi
    cloud (lewat REST API).
13. ✓ **Vercel `ignoreCommand`**: build preview dilewati kalau yang berubah cuma `*.md` / `docs/`.
14. ✓ **Update dependency minor/patch**: Next 16.5.3, eslint 10.17, eslint-config-next 16.5.3, Playwright 1.66,
    vitest 5.1.2, jsdom 31.3, commit-and-tag-version 13.6, @types/*, @vercel/speed-insights 2.1.1. TypeScript tetap
    `~6.0`. `npm audit` sudah bersih.
15. ✓ **Aturan workflow di docs** (CLAUDE.md, NOTES.md, DEVELOPMENT.md, TESTING.md):
    - cek dijalankan di sandbox (lengkap dengan e2e) sebelum tiap push, lapor apa yang lulus, gabung commit jadi
      satu push;
    - setelah push, tunggu preview Vercel Ready dan cek di sana sebelum bilang selesai;
    - sesi yang terbuka di branch `claude/*` pindah ke `dev` dan hapus branch itu (sandbox tidak bisa menghapus
      branch di GitHub, jadi Rahman yang hapus lewat UI);
    - "jawab dulu" / "konfirmasi dulu" = hanya jawab, tidak mengubah apa pun;
    - kerjaan dipecah jadi langkah bernomor dengan status, laporan singkat;
    - dependency baru dipin ke versi yang umurnya minimal dua minggu.
16. ✓ **Playwright `timezoneId`**: `lite` pakai `Asia/Jakarta`, Calcsss tetap `UTC`,
    karena tes Date mode sengaja netral zona waktu.

17. ✓ **Dari semua .md di `lite`** (DEVELOPMENT, TESTING, README, docs/SEO, RELEASE-CHECKLIST, RULES):
    - hanya `dev` → `staging` → `main`, tidak ada branch lain; author commit selalu Rahman (`rahmanhp`);
    - `robots.txt` memblokir preview (`VERCEL_ENV` bukan `production`), dengan unit test;
    - DEVELOPMENT: bagian Environment variables dan Reset version lewat `retag`;
    - SEO.md: bagian Search Console dan Robots; README: CI manual + Dependabot;
    - release checklist: cek sitemap berisi tanggal rilis dan `robots.txt` di production.

Yang **tidak** diambil (khusus `lite`): MDX/docs pipeline, Tailwind, token build (`build-tokens.js`), packages npm,
publish-npm workflow, prefix `liteds:` untuk storage (Calcsss bukan bagian ekosistem Lite).

## D. Workflow di sandbox

Yang semuanya bisa jalan dari sesi cloud: lint, typecheck, unit test, build, e2e (Chromium sandbox), cek browser di
5 lebar, push ke `dev`, `release`, `deploy` (setelah go-ahead), dispatch tag/CI/IndexNow, update Figma.
Yang tetap di Rahman: hapus branch di GitHub UI, secret GitHub/Vercel, approve di npm (tidak dipakai Calcsss).

## Urutan yang aku sarankan

1. C9–C15 (tooling) langsung di `dev`; thread lain masuk ke `dev` lewat PR.
2. Setelah semua masuk dan Rahman bilang rilis: CHANGELOG, `release` 2.3.0, `deploy`.
3. Terakhir: rapikan file Figma "Calcsss" sesuai web live 2.3.0.
