# Laravel-GIT

[Read in English (README.md)](README.md)

**Laravel-GIT** ialah kerangka aplikasi web moden berasaskan **TypeScript** yang membawakan gaya seni bina dan *developer experience* (DX) **Laravel** (*Routes*, *Controllers*, *Services*, *Models*, *Views*) ke persekitaran pengehosan statik **GitHub Pages**, dipacu oleh **GitHub Actions**, sedia sebagai **Progressive Web App (PWA)**, dan menyokong aliran **SQLite3 terenkripsi**.

🌐 **Demo Langsung:** [https://maui2023.github.io/Laravel-GIT](https://maui2023.github.io/Laravel-GIT)

---

## ✨ Ciri-Ciri Utama

* **Seni Bina MVC Gaya Laravel (TypeScript):** Susunan kod modular (`routes/`, `controllers/`, `services/`, `models/`, `views/`) dengan semakan jenis ketat (*strict typing*) dan penghalaan berasaskan hash (`#/`).
* **Antaramuka Gaya Bootstrap dengan CSS Tersuai (Tanpa Bootstrap CSS):** Reka bentuk kemas bertema *light mode* secara lalai yang dibina sepenuhnya dengan CSS tersuai tulen, dilengkapi butang ikon tukar **Dark / Light Mode** yang disimpan dalam `localStorage`.
* **Navigasi Melekat (*Sticky*) & Bar Mudah Alih Boleh Konfigurasi:**
  * **Desktop (`≥ 768px`):** Menu kepala (*header*) melekat di bahagian atas dan *footer* melekat di bahagian bawah pelayar.
  * **Mudah Alih (`< 768px`):** Menu kepala kekal melekat di atas, manakala menu navigasi menggunakan **Bottom Navigation Bar** (`bottom-nav`, menu ikon bawah sebagai tetapan lalai) atau **Menu Burger Beranimasi** (`burger`) yang boleh ditukar melalui `VITE_MOBILE_NAV_MODE` dalam `.env` / `.env.example`.
* **Sedia untuk PWA:** Dilengkapi `manifest.webmanifest`, *service worker* (`sw.js`) untuk cache luar talian, ikon aplikasi PNG segi empat (`192×192`, `512×512`, `180×180`), serta laluan relatif `./` yang serasi dengan sub-laluan GitHub Pages.
* **GitHub Pages Ready:** Dioptimumkan untuk binaan aset statik pantas menggunakan **Vite** tanpa memerlukan pelayan PHP tradisional.
* **Zero Hardcoded Secrets & Aliran SQLite3 Terenkripsi:** Semua kunci sensitif (`SQLITE_ENCRYPTION_KEY`) hanya diuruskan melalui **GitHub Actions Secrets** untuk menyulitkan fail `.sqlite` di dalam *runner* CI—tidak pernah dimasukkan ke dalam `dist/`.

---

## 📁 Struktur Projek

```text
laravel-git/
├── .github/
│   └── workflows/
│       └── deploy.yml              # Automasi build, enkripsi & deploy ke GitHub Pages
├── public/
│   ├── icons/
│   │   ├── apple-touch-icon.png    # Ikon sentuh iOS 180x180
│   │   ├── icon-192.png            # Ikon PWA 192x192
│   │   └── icon-512.png            # Ikon PWA & maskable 512x512
│   ├── manifest.webmanifest        # Manifes aplikasi web PWA
│   └── sw.js                       # Service worker untuk cache shell & aset luar talian
├── src/
│   ├── assets/
│   │   ├── laravel-hero.jpg        # Gambar banner halaman pendaratan
│   │   └── laravel-logo.webp       # Logo jenama navbar & favicon
│   ├── controllers/
│   │   └── HomeController.ts       # Pengawal logik & paparan
│   ├── core/
│   │   ├── EncryptionService.ts    # Utiliti Web Crypto AES-GCM sebelah klien
│   │   └── Router.ts               # Enjin penghalaan berasaskan hash
│   ├── models/
│   │   └── RecordModel.ts          # Struktur model & pengesah skema data
│   ├── routes/
│   │   └── web.ts                  # Definisi laluan URL aplikasi
│   ├── services/
│   │   └── SqliteService.ts        # Lapisan servis data & persekitaran tak segerak
│   ├── styles/
│   │   └── main.css                # CSS tersuai gaya Bootstrap (light & dark mode)
│   ├── views/
│   │   └── HomeView.ts             # Templat paparan HTML selamat XSS & kawalan UI
│   ├── main.ts                     # Titik masuk aplikasi & pendaftaran service worker
│   └── vite-env.d.ts               # Definisi jenis pemboleh ubah persekitaran Vite
├── .env.example                    # Contoh konfigurasi persekitaran
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
└── README-MY.md
```

---

## ⚙️ Konfigurasi Persekitaran (`.env.example`)

Salin `.env.example` ke `.env` (atau ubah terus dalam `.env.example` bagi `VITE_MOBILE_NAV_MODE`) untuk melaras tetapan aplikasi:

```dotenv
VITE_APP_NAME="Laravel-GIT"
VITE_APP_VERSION="2027"
VITE_DATA_MODE="sample"
VITE_APP_TAGLINE="Serverless Laravel-Inspired TypeScript Framework for GitHub Pages"
# Mod navigasi mudah alih: "bottom-nav" (lalai menu ikon bawah) | "burger" (menu dropdown beranimasi)
VITE_MOBILE_NAV_MODE="bottom-nav"
```

* `VITE_MOBILE_NAV_MODE="bottom-nav"` *(Lalai / Default)*: Memaparkan bar navigasi ikon di bahagian bawah skrin pada paparan mudah alih (`< 768px`), manakala mod desktop mengekalkan menu kepala dan *footer* melekat di bawah.
* `VITE_MOBILE_NAV_MODE="burger"`: Memaparkan butang menu burger dengan senarai dropdown beranimasi di bahagian atas pada paparan mudah alih (`< 768px`).

---

## 🔐 Keselamatan & Pengurusan Rahsia

1. **GitHub Secrets:** Semua kunci sensitif (seperti `SQLITE_ENCRYPTION_KEY`) disimpan secara eksklusif di **Settings → Secrets and variables → Actions**.
2. **Pemisahan Persekitaran:** Penyulitan fail SQLite3 dilakukan di dalam persekitaran *runner* GitHub Actions yang terasing; tiada kunci nyahsulit ditanam secara terbuka ke dalam aset *client-side* awam di GitHub Pages.

---

## 🚀 Pemasangan & Pembangunan Tempatan

```bash
# 1. Klon repositori
git clone https://github.com/maui2023/Laravel-GIT.git
cd Laravel-GIT

# 2. (Pilihan) Cipta fail persekitaran tempatan
cp .env.example .env

# 3. Pasang kebergantungan
npm install

# 4. Jalankan pelayan pembangunan tempatan
npm run dev

# 5. Semak jenis TypeScript dan bina aset produksi
npm run typecheck
npm run build

# 6. Pratonton binaan produksi secara tempatan (termasuk service worker PWA)
npm run preview
```

---

## 📄 Lesen

Projek ini dibangunkan di bawah lesen sumber terbuka [GNU General Public License v3.0 (GPL-3.0)](LICENSE) ([GitHub GPL-3.0](https://github.com/maui2023/Laravel-GIT?tab=GPL-3.0-1-ov-file)).
