# coneckin.github.io

Landing page resmi panduan instalasi, direktori portal kampus, unduh APK terbaru, serta **Dashboard Web Admin** ekosistem **Coneckin** (berbasis konvensi modular ES6 **Croot.js**).

- **Landing Page (Publik):** https://coneckin.github.io
- **Dashboard Web Admin (Bearer Token):** https://coneckin.github.io/admin.html
- **Unduh APK Terbaru:** https://github.com/coneckin/coneckin/releases/latest/download/coneckin.apk
- **Repositori Aplikasi & API:** https://github.com/coneckin/coneckin

## Struktur Direktori

```text
coneckin.github.io/
├── index.html                   # Halaman panduan publik, #panduan-alamat & unduh APK
├── admin.html                   # Dashboard Web Admin (CRUD portal, konfigurasi, laporan)
├── css/
│   ├── style.css                # Gaya responsif landing page (mode terang & gelap)
│   └── admin.css                # Gaya responsif dashboard admin (mode terang & gelap)
├── images/
│   └── contoh-alamat-portal.png # Ilustrasi panduan cara menyalin host portal
└── js/
    ├── croot.js                 # Entry point ES module landing page
    ├── admin-croot.js           # Entry point ES module dashboard admin
    ├── config/
    │   ├── url.js               # Konstanta endpoint publik & tautan rilis GitHub
    │   └── admin-url.js         # Konstanta endpoint admin, kode laporan & pola host
    ├── lib/
    │   ├── api.js               # Fetch JSON publik dengan timeout & validasi URL APK
    │   ├── dom.js               # Utilitas DOM publik bebas innerHTML / XSS
    │   ├── admin-api.js         # Klien HTTP admin (Authorization: Bearer + timeout)
    │   └── admin-dom.js         # Utilitas DOM admin bebas innerHTML / XSS
    └── controller/
        ├── landing.js           # Konsumsi GET /config, GET /portals, GET /health
        ├── theme.js             # Pengaturan tema terang/gelap landing page
        ├── admin.js             # Pengontrol CRUD portal, konfigurasi, dan moderasi laporan
        └── admin-theme.js       # Pengaturan tema terang/gelap dashboard admin
```

## Integrasi API

### Endpoint Publik (`index.html`)
Mengonsumsi endpoint baca publik dari server Coneckin (`https://panlink.alwaysdata.net`) dengan header CORS publik:
- `GET /config` — menampilkan versi rilis terbaru, pengumuman aplikasi, dan tautan unduh APK.
- `GET /portals` — menampilkan direktori portal kampus terverifikasi secara dinamis dengan fitur pencarian dan salin host.
- `GET /health` — menampilkan status ketersediaan API dan database `coneckin_db`.

### Endpoint Admin (`admin.html`)
Mengonsumsi endpoint administratif yang dilindungi `Authorization: Bearer <ADMIN_TOKEN>` (perbandingan SHA-256 waktu konstan) dan `adminCors` khusus origin terpercaya:
- `GET /portals?all=true`, `POST /portals`, `PUT /portals/:host`, `DELETE /portals/:host` — kelola direktori portal kampus (termasuk verifikasi).
- `PUT /config` — atur pesan pengumuman banner aplikasi dan batas `minSupportedCode`.
- `GET /reports`, `DELETE /reports/:id` — pantau rekap gangguan anonim dan moderasi laporan.

Token admin hanya disimpan di `sessionStorage` selama tab aktif dan tidak pernah mengakses kredensial WiFi pengguna (yang tersimpan terenkripsi lokal di `AndroidKeyStore` tiap perangkat).

## Lisensi

GNU GPL v3.
