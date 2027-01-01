# PR Notes

Catatan pekerjaan Calcsss (diperbarui 23 Des 2026). Tidak ada pekerjaan yang menunggu: semua poin rekap 19–20 Des
2026 sudah selesai. Poin A dan B rilis di **2.3.0** (20 Des 2026).

Status: ○ belum · ✱ sedang · ✓ selesai · ❓ butuh keputusan Rahman

**Keputusan (19 Des 2026):** TRX diganti coin lain yang ada di Coinbase. Komponen tetap Calcsss, foundations
(spacing, radius, border, motion, elevation) diambil dari Lite; font dan warna tetap Calcsss.

## A. Fix (bug di 2.2.1, rilis di 2.3.0)

- ✓ **A1. Tinggi display result (Standard & Scientific)**: tetap 108px di semua ukuran layar dan di fullscreen; hanya
  fullscreen di HP pendek (tinggi ≤800px, lebar <1024px) yang memakai 84px.
- ✓ **A2. Tinggi mode rail**: rail vertikal (desktop/laptop) setinggi panel kalkulator dan panel riwayat.
- ✓ **A3. Tinggi panel riwayat di mode Date**: mengikuti tinggi panel kalkulator, sama seperti mode lain.
- ✓ **A4. API crypto error**: ada dua penyebab.
  - TRX (TRON) sudah tidak ada di Coinbase, jadi diganti LINK (Chainlink). Pilihan tersimpan yang masih TRX kembali
    ke BTC → USD.
  - Coinbase diblokir di jaringan Indonesia, jadi harga otomatis diambil dari CoinGecko (fiat dari Frankfurter) kalau
    Coinbase gagal atau lebih dari 8 detik.
- ✓ **A5. Nama aplikasi di iPhone (Add to Home Screen)**: `appleWebApp.title` diisi "Calcsss". Nama di
  Settings > iCloud > Backup (`com.apple.WebKit.PushBundle.<ID>`) diatur iOS dan belum dicek ulang setelah rilis.

## B. Ikon dan foundations dari Lite (rilis di 2.3.0)

- ✓ **B6. Ganti `lite-icons-react` → `@liteds/icons-react`**: versi dipin `0.0.0`, nama `XStrokeIcon` / `XSolidIcon`.
  Tetap Stroke/Solid sesuai aturan state 2.1.0, tanpa Twotone.
- ✓ **B8. Foundations Lite Design System**: spacing, radius, border, motion dan elevation ada di
  `src/app/_foundations/` dan dipakai lewat CSS Modules. Komponen dan Tailwind Lite tidak dipakai.

## C. Tooling, CI dan docs (disamakan dengan repo `lite`)

- ✓ **C9. CI jalan otomatis di GitHub Actions** (sejak 23 Des 2026, menggantikan CI manual):
  - push ke `dev`: lint, typecheck, unit test, build dan e2e `@critical` (`ci-dev.yml`), kecuali kalau yang berubah
    cuma dokumen;
  - push ke `staging`: semua cek dengan e2e lengkap (`ci.yml`). `checkpoint` menunggu hasilnya, dan `deploy` menolak
    jalan kalau belum lulus.
- ✓ **C10. Versi GitHub Actions terbaru**: `checkout@v7`, `setup-node@v7`, `upload-artifact@v7`, `cache@v6`.
- ✓ **C11. Dependabot**: update bulanan ke `dev`, minor+patch digabung, major dikerjakan sebagai task sendiri.
- ✓ **C12. Tag workflow dengan input `retag`**: memindahkan tag `vX.Y.Z` ke commit rilis terbarunya.
- ✓ **C13. Vercel `ignoreCommand`**: sejak Jan 2027 `dev` hanya dibuild kalau pesan commit terakhir berisi `[preview]`.
- ✓ **C14. Update dependency minor/patch**. TypeScript tetap `~6.0`.
- ✓ **C15. Aturan workflow di docs** (CLAUDE.md, NOTES.md, DEVELOPMENT.md, TESTING.md).
- ✓ **C16. Playwright `timezoneId`** tetap `UTC`, karena tes mode Date sengaja netral zona waktu.
- ✓ **C17. Standar dari docs `lite`**: hanya `dev` → `staging` → `main`, `robots.txt` memblokir preview, bagian
  Environment variables dan Reset version di DEVELOPMENT.md, Search Console dan Robots di docs/SEO.md.

Yang **tidak** diambil (khusus `lite`): docs pipeline MDX, Tailwind, build token, publish npm, prefix `liteds:` untuk
storage.

## D. Alur rilis

1. Kerjakan dan cek di `dev` (CI hijau; preview Vercel lewat `[preview]` kalau ada yang perlu dilihat).
2. `release` setelah Rahman bilang rilis, lalu `checkpoint` ke `staging` sampai CI lulus. Perubahan internal tanpa
   versi baru langsung `checkpoint`.
3. Rahman review `staging`. Kalau ada error, fix di `dev` lalu `checkpoint` lagi.
4. `deploy` ke `main` hanya setelah Rahman bilang review-nya bersih.

## Jan 2027: penyelarasan teknis (di `dev`, belum rilis)

- ✓ Static export (`out/`), satu halaman 404 yang isinya ada di HTML, changelog dimuat saat dibuka, ikon maskable.
- ✓ Nama aksesibel tombol MC/MR/00, petunjuk shortcut ikut perangkat, tahun footer dari tanggal rilis (sebelumnya memicu
  hydration error setiap ganti tahun).
- ✓ Pengaman `release`, tolak atribusi Claude di commit, cek link dokumen, tag lewat REST API hanya dari `main`.
- ✓ Tes semua halaman di semua bahasa, `SECURITY.md`, `CONTRIBUTING.md`, template PR, aturan `[preview]`, `CLAUDE.md` ringkas.
- ○ Entri `CHANGELOG.md` dan nomor versi: disepakati dengan Rahman sebelum `release`.
