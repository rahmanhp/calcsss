# PR Notes

Catatan pekerjaan yang menunggu. Detail tiap poin dibahas dengan Rahman dulu sebelum dikerjakan
(sedang code freeze, belum ada development).

## Fix

1. **Tinggi display result (Standard & Scientific)**
   - Sekarang: tinggi area hitam result dinamis, ikut ukuran layar, dan jadi bug di ukuran tertentu.
   - Harusnya: tinggi fix sesuai ukuran yang sudah diset untuk tiap device.

2. **Tinggi mode rail**
   - Tinggi pilihan tipe kalkulator (mode rail vertikal, desktop/laptop) sama dengan tinggi panel
     kalkulator dan panel riwayat.

3. **Tinggi panel riwayat di mode Date**
   - Panel riwayat mengikuti tinggi panel kalkulator, sama seperti di mode lain.

4. **API crypto error**
   - Endpoint Coinbase (`api.coinbase.com/v2/exchange-rates`) merespons normal (200) saat dicek dari
     server, jadi kemungkinan masalahnya di sisi browser (CORS, parsing respons, atau cache
     LocalStorage `calcsss-crypto-rates`). Cari penyebabnya dulu sebelum fix.

## Berikutnya

5. **Samakan standar dengan repo lite**
   - Repo lite jadi acuan standar proyek (design system, teknologi selalu versi terbaru).
   - Ambil yang ada di lite tapi belum ada di calcsss: tooling, versi, CI, scripts, docs, struktur.
   - Ikon dan brand pindah dari `lite-icons-react` ke package `liteicons` (isi sama, disesuaikan
     dengan brand design system lite). Cek API-nya dan dampaknya ke `StateIcon`.
   - Cek di mana `liteicons` dipublish (npm publik atau registry private yang butuh token), dan
     apakah ada aset brand lain (token warna, font, logo) yang ikut diambil dari lite.

6. **Nama aplikasi di iPhone (Add to Home Screen)**
   - Di Settings > iCloud > Backup, nama yang muncul `com.apple.WebKit.PushBundle.<ID>`, bukan
     Calcsss (ikonnya sudah benar).
   - Cek `name` / `short_name` di manifest, `apple-mobile-web-app-title`, dan `<title>`. Bisa jadi
     memang perilaku iOS yang tidak bisa diatur.
