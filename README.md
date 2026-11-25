# coneckin.github.io

Landing page resmi panduan instalasi, direktori portal kampus, dan unduh APK terbaru **Coneckin** (berbasis konvensi modular ES6 **Croot.js**).

- **Alamat GitHub Pages:** https://coneckin.github.io
- **Unduh APK Terbaru:** https://github.com/coneckin/coneckin/releases/latest/download/coneckin.apk
- **Repositori Aplikasi & API:** https://github.com/coneckin/coneckin

## Struktur Direktori

```text
coneckin.github.io/
├── index.html                 # Struktur semantik halaman panduan & unduh APK
├── css/
│   └── style.css              # Gaya responsif (mode terang & gelap)
└── js/
    ├── croot.js               # Entry point ES module utama (konvensi Croot.js)
    ├── config/
    │   └── url.js             # Konstanta endpoint API & tautan rilis GitHub
    ├── lib/
    │   ├── api.js             # Fetch JSON dengan timeout & validasi URL APK
    │   └── dom.js             # Utilitas DOM aman (bebas innerHTML / XSS)
    └── controller/
        ├── landing.js         # Konsumsi GET /config, GET /portals, GET /health
        └── theme.js           # Pengaturan tema terang/gelap
```

## Integrasi API

Halaman ini mengonsumsi endpoint baca publik dari server Coneckin (`https://panlink.alwaysdata.net`) yang telah dilengkapi header CORS:

- `GET /config` — menampilkan versi rilis terbaru, pengumuman aplikasi, dan tautan unduh APK.
- `GET /portals` — menampilkan direktori portal kampus terverifikasi secara dinamis dengan fitur pencarian dan salin host.
- `GET /health` — menampilkan status ketersediaan API dan database `coneckin_db`.

Apabila server API sedang tidak dapat dijangkau, halaman tetap berfungsi penuh menggunakan tautan rilis langsung GitHub dan direktori cadangan lokal (`ULBI — ypbpi.hotspot`).

## Lisensi

GNU GPL v3.
