import type { ModeContentSet } from "../modeContent";

const SHARED_SHORTCUTS = [
  { keys: "Alt + 1 … Alt + 5", action: "Pindah antara Standar, Ilmiah, Konversi, Mata Uang, dan Tanggal" },
  { keys: "/", action: "Cari di riwayat perhitungan" },
  { keys: "F", action: "Nyalakan atau matikan layar penuh (Esc juga keluar)" },
];

export const id: ModeContentSet = {
  standard: {
    mode: "standard",
    title: "Kalkulator Online — Gratis, Cepat & Simpel | Calcsss",
    description:
      "Kalkulator online gratis dengan pratinjau hasil langsung, dukungan keyboard, tombol memori, dan riwayat yang bisa dicari. Jalan di desktop, tablet, dan HP — tanpa iklan, tanpa daftar.",
    keywords: [
      "kalkulator online",
      "kalkulator",
      "kalkulator gratis",
      "kalkulator sederhana",
      "kalkulator persen",
      "kalkulator dengan riwayat",
      "hitung persen",
      "kalkulator web",
    ],
    h1: "Kalkulator online gratis",
    intro: [
      "Calcsss adalah kalkulator online gratis untuk hitungan sehari-hari: menjumlah tagihan, bagi biaya patungan, menghitung diskon, atau mengecek persentase. Ketik pakai keyboard atau tekan tombolnya — ekspresinya tetap terlihat, dan pratinjau langsung menampilkan jawaban sebelum kamu menekan =.",
      "Setiap hasil tersimpan di riwayat yang bisa dicari di browser-mu sendiri, jadi kamu bisa menyematkan angka yang sering dipakai dan memakai ulang ekspresi atau hasil dengan sekali ketuk. Tidak ada data yang dikirim ke server, dan tidak ada yang perlu dipasang atau didaftarkan.",
    ],
    steps: {
      title: "Cara memakai kalkulator online",
      items: [
        "Ketik angka dengan keyboard atau tekan tombol angka.",
        "Tambahkan operator (+, −, ×, ÷) lalu angka berikutnya. Pakai ( ) untuk kurung dan % untuk persen.",
        "Salah ketik? Tombol ⌫ di sebelah C menghapus digit terakhir, dan C menghapus semuanya.",
        "Lihat pratinjau LIVE di bawah ekspresi — isinya hasil yang akan keluar saat menekan =.",
        "Tekan = atau Enter untuk mendapatkan hasil. Hasilnya otomatis tersimpan di Riwayat.",
        "Lanjutkan dari hasil dengan operator lain, atau mulai perhitungan baru dengan mengetik angka.",
      ],
    },
    features: {
      title: "Apa saja yang bisa dilakukan kalkulator ini",
      items: [
        { name: "Pratinjau langsung", text: "Lihat jawabannya saat mengetik, tanpa langsung masuk ke riwayat." },
        { name: "Urutan operasi yang benar", text: "Perkalian dan pembagian dihitung sebelum penjumlahan dan pengurangan; isi kurung dihitung paling dulu." },
        { name: "Persentase", text: "50% × 40 menghasilkan 20, dan 200 + 10% menambahkan sepuluh persen dari 200." },
        { name: "Tombol memori", text: "MC, MR, M+, M− dan MS menyimpan total berjalan yang tetap ada meski halaman dimuat ulang." },
        { name: "Riwayat dengan pencarian dan sematan", text: "25 perhitungan terakhir, bisa dicari lewat ekspresi atau hasil. Entri yang disematkan tidak pernah terhapus." },
        { name: "Salin hasil", text: "Salin hasil saat ini ke clipboard dengan sekali klik." },
        { name: "Layar penuh", text: "Sembunyikan semua kecuali kalkulator dan riwayat lalu isi tinggi layar seperti aplikasi kalkulator — tekan F atau tombol layar penuh." },
        { name: "10 bahasa", text: "English, Bahasa Indonesia, 中文, हिन्दी, Español, Français, Português, Русский, 日本語 dan Deutsch — pilih dari menu bahasa." },
      ],
    },
    shortcuts: [
      { keys: "0–9 dan .", action: "Ketik angka" },
      { keys: "+  -  *  /", action: "Tambah, kurang, kali, bagi" },
      { keys: "%", action: "Persen" },
      { keys: "( dan )", action: "Kurung" },
      { keys: "Enter atau =", action: "Hitung hasilnya" },
      { keys: "Backspace", action: "Hapus digit terakhir" },
      { keys: "Delete", action: "Hapus entri terakhir (CE)" },
      { keys: "Esc", action: "Hapus semuanya (C)" },
      ...SHARED_SHORTCUTS,
    ],
    tables: [
      {
        caption: "Contoh persentase",
        columns: ["Yang diketik", "Hasil", "Artinya"],
        rows: [
          ["20% × 150", "30", "20 persen dari 150"],
          ["150 + 20%", "180", "150 ditambah 20 persen dari 150"],
          ["150 − 20%", "120", "150 dikurangi 20 persen (diskon 20%)"],
          ["30 ÷ 150 × 100", "20", "30 adalah 20 persen dari 150"],
        ],
      },
    ],
    faqs: [
      {
        question: "Apakah kalkulator online ini gratis?",
        answer: "Ya. Calcsss sepenuhnya gratis, tanpa iklan, dan tidak perlu akun. Semuanya berjalan di browser-mu.",
      },
      {
        question: "Apakah kalkulator ini mengikuti urutan operasi?",
        answer:
          "Ya. Kurung dihitung dulu, lalu pangkat, lalu perkalian dan pembagian, baru penjumlahan dan pengurangan — jadi 2 + 3 × 4 menghasilkan 14, bukan 20.",
      },
      {
        question: "Bagaimana cara menghitung persentase?",
        answer:
          "Ketik persentasenya diikuti % lalu kalikan: 15% × 80 menghasilkan 12. Untuk menambah atau mengurangi persentase, ketik 80 + 15% atau 80 − 15%.",
      },
      {
        question: "Di mana riwayat perhitunganku disimpan?",
        answer:
          "Di local storage browser pada perangkat ini saja. Tidak pernah diunggah. Menghapus data browser atau menekan ikon tempat sampah akan menghapusnya.",
      },
      {
        question: "Bisakah kalkulator dipakai dengan keyboard?",
        answer:
          "Bisa. Angka, operator, Enter, Backspace, Delete, dan Esc semuanya berfungsi, Alt + 1 sampai Alt + 5 untuk pindah mode kalkulator, dan F untuk menyalakan atau mematikan layar penuh.",
      },
      {
        question: "Bisakah kalkulator dipakai dalam layar penuh?",
        answer:
          "Bisa. Tekan F atau tombol layar penuh di sebelah nama mode. Halaman di sekitar kalkulator menghilang dan kalkulator mengisi tinggi layar dengan tombol yang lebih besar, seperti aplikasi kalkulator. Tekan F, Esc, atau tombol yang sama untuk kembali.",
      },
      {
        question: "Apakah bisa dipakai di HP?",
        answer:
          "Bisa. Tampilannya menyesuaikan HP dan tablet: bar mode ada di atas kalkulator dan Riwayat terbuka sebagai sheet dari bawah layar.",
      },
      {
        question: "Apakah Calcsss tersedia dalam bahasa lain?",
        answer:
          "Ya. Calcsss tersedia dalam 10 bahasa: Inggris, Indonesia, Mandarin, Hindi, Spanyol, Prancis, Portugis, Rusia, Jepang, dan Jerman. Pilih dari menu bahasa di bar navigasi; format angka tetap sama di semua bahasa.",
      },
    ],
  },
  scientific: {
    mode: "scientific",
    title: "Kalkulator Ilmiah Online — sin, cos, log, pangkat | Calcsss",
    description:
      "Kalkulator ilmiah online gratis dengan trigonometri (sin, cos, tan dan inversnya), logaritma, pangkat, akar, faktorial, π dan e, derajat atau radian, memori, dan riwayat.",
    keywords: [
      "kalkulator ilmiah",
      "kalkulator ilmiah online",
      "kalkulator scientific",
      "kalkulator trigonometri",
      "kalkulator sin cos tan",
      "kalkulator logaritma",
      "kalkulator pangkat",
      "kalkulator faktorial",
    ],
    h1: "Kalkulator ilmiah online",
    intro: [
      "Kalkulator ilmiah Calcsss punya fungsi yang kamu butuhkan untuk sekolah, kuliah, dan pekerjaan teknik: sinus, kosinus, dan tangen beserta inversnya, logaritma natural dan basis 10, pangkat dan akar, faktorial, kebalikan, serta konstanta π dan e.",
      "Ganti antara derajat dan radian dengan satu tombol, simpan nilai di memori, dan panggil jawaban terakhir dengan Ans. Pratinjau langsung menampilkan hasil saat mengetik, dan setiap perhitungan masuk ke riwayat yang bisa dicari.",
    ],
    steps: {
      title: "Cara memakai kalkulator ilmiah",
      items: [
        "Pilih DEG atau RAD dulu — fungsi trigonometri memakai satuan sudut yang dipilih (bawaannya derajat).",
        "Tekan fungsi seperti sin, log, atau √. Kurungnya langsung terbuka, misalnya sin(.",
        "Ketik nilainya lalu tutup kurung dengan ( ) atau tombol ), misalnya sin(30).",
        "Pakai INV untuk beralih ke fungsi invers: sin⁻¹, cos⁻¹, tan⁻¹, eˣ, dan 10ˣ.",
        "Tekan = untuk menghitung. Ans memanggil jawaban sebelumnya untuk langkah berikutnya.",
      ],
    },
    features: {
      title: "Fungsi ilmiah",
      items: [
        { name: "Trigonometri", text: "sin, cos, tan dan inversnya (arcsin, arccos, arctan) dalam derajat atau radian." },
        { name: "Logaritma", text: "ln (logaritma natural) dan log (basis 10); INV mengubahnya jadi eˣ dan 10ˣ." },
        { name: "Pangkat dan akar", text: "x², xʸ untuk pangkat berapa pun, √ untuk akar kuadrat, dan EXP untuk notasi ilmiah (×10ⁿ)." },
        { name: "Faktorial dan kebalikan", text: "n! untuk faktorial dan 1/x untuk kebalikan." },
        { name: "Konstanta", text: "π (pi ≈ 3.14159) dan e (bilangan Euler ≈ 2.71828)." },
        { name: "Ans dan memori", text: "Pakai ulang jawaban terakhir, dan simpan nilai dengan MS, M+, dan M−." },
      ],
    },
    shortcuts: [
      { keys: "( dan )", action: "Buka dan tutup kurung" },
      { keys: "^", action: "Pangkat (xʸ)" },
      { keys: "!", action: "Faktorial" },
      { keys: "p", action: "Sisipkan π" },
      { keys: "e", action: "Sisipkan e" },
      { keys: "Enter atau =", action: "Hitung hasilnya" },
      { keys: "Backspace", action: "Hapus karakter terakhir" },
      { keys: "Esc", action: "Hapus semuanya" },
      ...SHARED_SHORTCUTS,
    ],
    tables: [
      {
        caption: "Nilai trigonometri umum (derajat)",
        columns: ["Sudut", "sin", "cos", "tan"],
        rows: [
          ["0°", "0", "1", "0"],
          ["30°", "0.5", "0.866025", "0.577350"],
          ["45°", "0.707107", "0.707107", "1"],
          ["60°", "0.866025", "0.5", "1.732051"],
          ["90°", "1", "0", "tak terdefinisi"],
        ],
      },
      {
        caption: "Referensi fungsi",
        columns: ["Tombol", "Arti", "Contoh", "Hasil"],
        rows: [
          ["log", "Logaritma basis 10", "log(1000)", "3"],
          ["ln", "Logaritma natural", "ln(e)", "1"],
          ["xʸ", "Pangkat", "2^10", "1,024"],
          ["√", "Akar kuadrat", "√(144)", "12"],
          ["n!", "Faktorial", "5!", "120"],
          ["1/x", "Kebalikan", "1/8", "0.125"],
        ],
      },
    ],
    faqs: [
      {
        question: "Bagaimana cara beralih antara derajat dan radian?",
        answer:
          "Tekan tombol DEG di mode Ilmiah. Tombol ini beralih ke RAD dan kembali; satuan yang aktif juga terlihat di bagian atas layar.",
      },
      {
        question: "Bagaimana cara menghitung arcsin, arccos, atau arctan?",
        answer: "Nyalakan INV, lalu tekan sin, cos, atau tan — tombolnya berubah jadi sin⁻¹, cos⁻¹, dan tan⁻¹. Dalam derajat, sin⁻¹(1) menghasilkan 90.",
      },
      {
        question: "Apa bedanya log dan ln?",
        answer: "log adalah logaritma basis 10 (log(100) = 2); ln adalah logaritma natural dengan basis e (ln(e) = 1).",
      },
      {
        question: "Bagaimana cara memasukkan angka dalam notasi ilmiah?",
        answer: "Ketik angkanya, tekan EXP, lalu ketik eksponennya: 3 EXP 8 berarti 3 × 10⁸.",
      },
      {
        question: "Apa fungsi Ans?",
        answer: "Ans menyisipkan hasil perhitungan sebelumnya, jadi kamu bisa membuat perhitungan bertahap tanpa mengetik ulang angka.",
      },
    ],
  },
  convert: {
    mode: "convert",
    title: "Konversi Satuan — Panjang, Berat, Suhu & Lainnya | Calcsss",
    description:
      "Konversi satuan online gratis untuk panjang, berat, suhu, luas, volume, kecepatan, data, dan waktu. Ubah km ke mil, kg ke lb, °C ke °F, dan lainnya secara instan.",
    keywords: [
      "konversi satuan",
      "konverter satuan",
      "km ke mil",
      "kg ke pon",
      "celsius ke fahrenheit",
      "cm ke inci",
      "konversi ukuran",
      "konverter metrik",
    ],
    h1: "Konversi satuan",
    intro: [
      "Konversi antara satuan metrik dan imperial dalam delapan kategori: panjang, berat, suhu, luas, volume, kecepatan, data, dan waktu. Ketik nilainya dan hasil konversi langsung diperbarui — tidak perlu tombol konversi.",
      "Pilih satuan dari menu Dari dan Ke, tukar dengan sekali ketuk, atau pindah kolom yang diketik. Calcsss mengingat satuan terakhir untuk setiap kategori.",
    ],
    steps: {
      title: "Cara konversi satuan",
      items: [
        "Pilih kategori: Panjang, Berat, Suhu, Luas, Volume, Kecepatan, Data, atau Waktu.",
        "Pilih satuan yang kamu punya di Dari dan satuan yang kamu mau di Ke.",
        "Ketik nilainya dengan keypad atau keyboard — kolom lainnya langsung berubah.",
        "Pakai tombol ⇆ untuk menukar satuan, atau ⇅ (atau tombol panah) untuk mengetik di kolom satunya.",
      ],
    },
    features: {
      title: "Satuan yang didukung",
      items: [
        { name: "Panjang", text: "Milimeter, sentimeter, meter, kilometer, inci, kaki, yard, mil, mil laut." },
        { name: "Berat", text: "Miligram, gram, kilogram, ton metrik, ons, pon, stone." },
        { name: "Suhu", text: "Celsius, Fahrenheit, dan Kelvin, termasuk nilai negatif." },
        { name: "Luas", text: "Sentimeter persegi, meter persegi, kilometer persegi, hektare, inci persegi, kaki persegi, acre, mil persegi." },
        { name: "Volume", text: "Mililiter, liter, meter kubik, sendok teh, sendok makan, ons cairan, cangkir, galon AS." },
        { name: "Kecepatan, data, dan waktu", text: "m/s, km/jam, mph, knot, ft/s; bit sampai terabyte serta KiB sampai GiB; milidetik sampai tahun." },
      ],
    },
    shortcuts: [
      { keys: "0–9 dan .", action: "Ketik nilai" },
      { keys: "Backspace", action: "Hapus digit terakhir" },
      { keys: "Esc", action: "Kembali ke 0" },
      { keys: "- (minus)", action: "Nilai negatif (khusus Suhu)" },
      { keys: "↑ / ↓", action: "Ketik di kolom satunya" },
      ...SHARED_SHORTCUTS,
    ],
    tables: [
      {
        caption: "Konversi umum",
        columns: ["Dari", "Ke", "Faktor"],
        rows: [
          ["1 kilometer", "mil", "0.621371"],
          ["1 mil", "kilometer", "1.609344"],
          ["1 inci", "sentimeter", "2.54"],
          ["1 kaki", "meter", "0.3048"],
          ["1 kilogram", "pon", "2.204623"],
          ["1 pon", "kilogram", "0.453592"],
          ["1 liter", "galon AS", "0.264172"],
          ["1 km/jam", "mph", "0.621371"],
        ],
      },
      {
        caption: "Konversi suhu",
        columns: ["Celsius", "Fahrenheit", "Kelvin"],
        rows: [
          ["−40 °C", "−40 °F", "233.15 K"],
          ["0 °C", "32 °F", "273.15 K"],
          ["20 °C", "68 °F", "293.15 K"],
          ["37 °C", "98.6 °F", "310.15 K"],
          ["100 °C", "212 °F", "373.15 K"],
        ],
      },
    ],
    faqs: [
      {
        question: "Bagaimana cara mengubah Celsius ke Fahrenheit?",
        answer: "Kalikan dengan 9/5 lalu tambah 32: °F = °C × 9/5 + 32. Jadi 25 °C sama dengan 77 °F. Di Calcsss, pilih Suhu, Celsius → Fahrenheit, lalu ketik nilainya.",
      },
      {
        question: "Satu kilometer berapa mil?",
        answer: "Satu kilometer sama dengan 0.621371 mil, dan satu mil tepat 1.609344 kilometer.",
      },
      {
        question: "Satu kilogram berapa pon?",
        answer: "Satu kilogram sekitar 2.204623 pon; satu pon tepat 0.45359237 kilogram.",
      },
      {
        question: "Apa bedanya MB dan MiB?",
        answer:
          "MB (megabyte) memakai pangkat 10: 1 MB = 1,000,000 byte. MiB (mebibyte) memakai pangkat 2: 1 MiB = 1,048,576 byte. Produsen penyimpanan memakai MB/GB; banyak sistem operasi menampilkan MiB/GiB.",
      },
      {
        question: "Galon dan cangkirnya versi AS atau imperial?",
        answer: "Satuan AS: 1 galon AS = 3.785411784 liter dan 1 cangkir AS sekitar 236.6 mililiter.",
      },
    ],
  },
  currency: {
    mode: "currency",
    title: "Konversi Mata Uang — Kurs Harian & Harga Kripto | Calcsss",
    description:
      "Konversi mata uang gratis dengan kurs harian untuk 30+ mata uang (USD, EUR, GBP, JPY, IDR, dan lainnya) plus harga langsung Bitcoin, Ethereum, dan kripto populer lainnya.",
    keywords: [
      "konversi mata uang",
      "kurs hari ini",
      "usd ke idr",
      "dolar ke rupiah",
      "kalkulator kurs",
      "konverter rupiah",
      "kurs euro",
      "konversi kripto",
      "btc ke idr",
    ],
    h1: "Konversi mata uang",
    intro: [
      "Konversi antara lebih dari 30 mata uang memakai kurs referensi harian resmi. Ketik jumlahnya dan nilai konversi langsung diperbarui; baris di bawah kolom menampilkan kurs untuk satu unit dan tanggal kurs tersebut diterbitkan.",
      "Kurs berasal dari Frankfurter, layanan open-source gratis yang menerbitkan ulang kurs referensi Bank Sentral Eropa dan bank sentral lainnya. Kurs diperbarui sekali per hari kerja, disimpan di browser-mu, dan diambil ulang paling sering sekali sehari — kalau sedang offline, Calcsss tetap memakai kurs terakhir yang tersimpan dan memberi tahu umurnya.",
      "Ganti chip di atas kolom ke Kripto untuk melihat harga sepuluh kripto populer — Bitcoin, Ethereum, Tether, XRP, BNB, Solana, USD Coin, Dogecoin, Cardano, dan Chainlink — dalam mata uang yang didukung, atau antar sesama kripto. Harga kripto berasal dari Coinbase dan diperbarui setiap beberapa menit.",
    ],
    steps: {
      title: "Cara konversi mata uang",
      items: [
        "Pilih Fiat untuk mata uang biasa atau Kripto untuk Bitcoin dan koin lainnya.",
        "Pilih mata uang yang kamu punya di Dari — daftarnya menampilkan kode beserta nama, misalnya USD · Dolar AS.",
        "Pilih mata uang yang kamu mau di Ke.",
        "Ketik jumlahnya. Hasil konversi langsung muncul.",
        "Tukar kedua mata uang dengan ⇆, atau tekan ⇅ untuk mengetik jumlah di mata uang satunya.",
        "Cek “Kurs per …” (atau “Harga per …” untuk kripto) untuk melihat seberapa baru angkanya.",
      ],
    },
    features: {
      title: "Fitur konversi mata uang",
      items: [
        { name: "Kurs referensi harian", text: "Diterbitkan sekali per hari kerja sekitar pukul 16:00 CET; akhir pekan dan hari libur memakai kurs hari kerja terakhir." },
        { name: "30+ mata uang", text: "Mata uang utama dan Asia-Pasifik, termasuk USD, EUR, GBP, JPY, CNY, IDR, SGD, MYR, THB, PHP, KRW, INR, dan AUD." },
        { name: "Harga kripto", text: "BTC, ETH, USDT, XRP, BNB, SOL, USDC, DOGE, ADA, dan LINK dari Coinbase, diperbarui paling cepat setiap 5 menit." },
        { name: "Bisa offline", text: "Kurs terakhir disimpan di browser-mu, lengkap dengan tanggalnya." },
        { name: "Pembulatan yang pas", text: "Rupiah, yen, won, forint, dan króna ditampilkan tanpa desimal; mata uang lain dengan dua desimal." },
        { name: "Privat", text: "Jumlah yang kamu ketik tidak pernah keluar dari perangkatmu — hanya tabel kurs publik yang diunduh." },
      ],
    },
    shortcuts: [
      { keys: "0–9 dan .", action: "Ketik jumlah" },
      { keys: "Backspace", action: "Hapus digit terakhir" },
      { keys: "Esc", action: "Kembali ke 0" },
      { keys: "↑ / ↓", action: "Ketik di mata uang satunya" },
      ...SHARED_SHORTCUTS,
    ],
    tables: [
      {
        caption: "Mata uang yang didukung",
        columns: ["Kode", "Mata uang"],
        rows: [
          ["AUD", "Dolar Australia"],
          ["BRL", "Real Brasil"],
          ["CAD", "Dolar Kanada"],
          ["CHF", "Franc Swiss"],
          ["CNY", "Yuan Tiongkok"],
          ["EUR", "Euro"],
          ["GBP", "Pound Sterling"],
          ["HKD", "Dolar Hong Kong"],
          ["IDR", "Rupiah Indonesia"],
          ["INR", "Rupee India"],
          ["JPY", "Yen Jepang"],
          ["KRW", "Won Korea Selatan"],
          ["MXN", "Peso Meksiko"],
          ["MYR", "Ringgit Malaysia"],
          ["NZD", "Dolar Selandia Baru"],
          ["PHP", "Peso Filipina"],
          ["SGD", "Dolar Singapura"],
          ["THB", "Baht Thailand"],
          ["TRY", "Lira Turki"],
          ["USD", "Dolar AS"],
          ["ZAR", "Rand Afrika Selatan"],
        ],
      },
      {
        caption: "Kripto yang didukung",
        columns: ["Kode", "Koin"],
        rows: [
          ["BTC", "Bitcoin"],
          ["ETH", "Ethereum"],
          ["USDT", "Tether"],
          ["XRP", "XRP"],
          ["BNB", "BNB"],
          ["SOL", "Solana"],
          ["USDC", "USD Coin"],
          ["DOGE", "Dogecoin"],
          ["ADA", "Cardano"],
          ["LINK", "Chainlink"],
        ],
      },
    ],
    faqs: [
      {
        question: "Dari mana kurs ini berasal?",
        answer:
          "Dari Frankfurter (frankfurter.dev), yang menerbitkan kurs referensi resmi Bank Sentral Eropa dan lembaga lainnya. Ini kurs tengah (mid-market), bukan kurs yang dipakai bank atau penyedia kartu.",
      },
      {
        question: "Seberapa sering kursnya diperbarui?",
        answer:
          "Sekali per hari kerja, sekitar pukul 16:00 CET. Calcsss mengecek kurs baru paling sering sekali sehari dan menampilkan tanggal terbitnya di samping hasil.",
      },
      {
        question: "Kenapa kurs bank-ku berbeda?",
        answer:
          "Bank, jaringan kartu, dan money changer menambahkan margin atau biaya ke kurs referensi. Pakai hasilnya sebagai patokan, bukan sebagai penawaran transaksi.",
      },
      {
        question: "Apakah konversi mata uang bisa dipakai offline?",
        answer: "Bisa, dengan kurs terakhir yang sudah diunduh. Kalau layanan kurs tidak bisa dihubungi, Calcsss memberi tahu dan tetap menampilkan kurs tersimpan beserta tanggalnya.",
      },
      {
        question: "Bagaimana cara mengubah dolar AS ke rupiah?",
        answer: "Pilih USD di Dari dan IDR di Ke, lalu ketik jumlahnya. Baris di bawah kolom menunjukkan berapa rupiah untuk satu dolar menurut kurs referensi terbaru.",
      },
      {
        question: "Bagaimana cara mengubah Bitcoin ke rupiah atau dolar?",
        answer:
          "Ganti ke Kripto, pilih BTC di Dari dan IDR atau USD di Ke, lalu ketik jumlahnya. Harga berasal dari Coinbase, diperbarui setiap beberapa menit, dan ditampilkan bersama jam pengambilannya; sifatnya indikatif, bukan penawaran bursa.",
      },
    ],
  },
  date: {
    mode: "date",
    title: "Kalkulator Tanggal — Selisih Hari, Tambah & Kurang | Calcsss",
    description:
      "Kalkulator tanggal gratis: hitung hari, minggu, bulan, dan tahun di antara dua tanggal, atau tambah dan kurangi hari, bulan, dan tahun dari sebuah tanggal. Memperhitungkan tahun kabisat dan akhir bulan.",
    keywords: [
      "kalkulator tanggal",
      "hitung selisih hari",
      "penghitung hari",
      "tambah hari ke tanggal",
      "selisih tanggal",
      "berapa hari lagi",
      "kalkulator umur",
      "hitung tanggal mundur",
    ],
    h1: "Kalkulator tanggal",
    intro: [
      "Cari tahu berapa hari, minggu, bulan, dan tahun di antara dua tanggal — untuk tenggat, rencana proyek, liburan, masa pemberitahuan, atau umur seseorang. Atau mulai dari sebuah tanggal lalu tambah atau kurangi tahun, bulan, dan hari untuk mendapatkan tanggal kalender yang tepat.",
      "Calcsss menghitung di kalender seperti cara orang biasa: tahun penuh dulu, lalu bulan penuh, lalu sisa harinya, dan tahun kabisat serta bulan pendek sudah diperhitungkan.",
    ],
    steps: {
      title: "Cara memakai kalkulator tanggal",
      items: [
        "Pilih Selisih untuk membandingkan dua tanggal, atau Tambah / Kurang untuk bergerak dari sebuah tanggal.",
        "Selisih: atur tanggal Dari dan Sampai lewat kalender, atau tekan Hari ini. Ketuk judul bulan untuk lompat ke bulan lain, dan ketuk lagi untuk memilih tahun.",
        "Baca hasilnya dalam tahun, bulan, dan hari, plus total dalam hari dan minggu.",
        "Tambah / Kurang: pilih tanggal mulai, pilih Tambah atau Kurang, lalu atur tahun, bulan, dan harinya.",
        "Hasilnya menampilkan tanggal baru beserta harinya dan berapa hari jaraknya.",
      ],
    },
    features: {
      title: "Fitur kalkulator tanggal",
      items: [
        { name: "Selisih hari antar tanggal", text: "Total hari dan minggu di antara dua tanggal, dalam urutan mana pun." },
        { name: "Tahun, bulan, hari", text: "Rincian ala kalender seperti “11 bulan, 1 hari”." },
        { name: "Tambah atau kurang", text: "Geser tanggal dengan berapa pun tahun, bulan, dan hari." },
        { name: "Paham akhir bulan", text: "31 Januari + 1 bulan menjadi 28 Februari (29 di tahun kabisat), tidak pernah tanggal di bulan Maret." },
        { name: "Pemilih tanggal cepat", text: "Lompat langsung ke bulan atau tahun mana pun dari judul kalender — praktis untuk tanggal lahir dan periode panjang." },
        { name: "Lengkap dengan hari", text: "Setiap tanggal menampilkan nama harinya, misalnya Rab, 2 Des 2026." },
      ],
    },
    shortcuts: SHARED_SHORTCUTS,
    tables: [
      {
        caption: "Contoh",
        columns: ["Perhitungan", "Hasil"],
        rows: [
          ["1 Jan 2026 → 2 Des 2026", "11 bulan, 1 hari (335 hari)"],
          ["2 Des 2026 + 90 hari", "Sel, 2 Mar 2027"],
          ["31 Jan 2027 + 1 bulan", "Min, 28 Feb 2027"],
          ["29 Feb 2028 + 1 tahun", "Rab, 28 Feb 2029"],
          ["2 Des 2026 − 6 bulan", "Sel, 2 Jun 2026"],
        ],
      },
    ],
    faqs: [
      {
        question: "Bagaimana cara menghitung hari di antara dua tanggal?",
        answer: "Buka Selisih, atur tanggal Dari dan Sampai, lalu baca totalnya di bawah hasil — misalnya 1 Januari sampai 2 Desember 2026 adalah 335 hari.",
      },
      {
        question: "Apakah tanggal akhir ikut dihitung?",
        answer: "Tidak. Hasilnya adalah jumlah hari dari tanggal awal ke tanggal akhir, jadi Senin ke Selasa adalah 1 hari. Tambahkan 1 kalau kamu perlu menghitung kedua hari.",
      },
      {
        question: "Apa yang terjadi kalau 31 Januari ditambah satu bulan?",
        answer: "Tanggalnya dipepetkan ke hari terakhir bulan yang lebih pendek: 31 Januari + 1 bulan menjadi 28 Februari, atau 29 Februari di tahun kabisat.",
      },
      {
        question: "Bisakah dipakai untuk menghitung umur?",
        answer: "Bisa. Masukkan tanggal lahirmu di Dari dan hari ini di Sampai — tahun, bulan, dan hari di hasilnya adalah umurmu yang tepat.",
      },
      {
        question: "Apakah tahun kabisat diperhitungkan?",
        answer: "Ya. Semua perhitungan memakai kalender sungguhan, termasuk 29 Februari di tahun kabisat.",
      },
    ],
  },
};
