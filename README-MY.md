# Laravel-GIT

[Read in English (README.md)](README.md)

**Laravel-GIT** ialah kerangka aplikasi web moden berasaskan **TypeScript** yang membawakan gaya seni bina dan *developer experience* (DX) **Laravel** (*Routes*, *Controllers*, *Services*, *Models*, *Views*) ke persekitaran pengehosan statik **GitHub Pages**, dipacu oleh **GitHub Actions** dan sokongan aliran **SQLite3 terenkripsi**.

---

## ✨ Ciri-Ciri Utama

* **Seni Bina Gaya Laravel (TypeScript):** Susunan kod modular (`routes/`, `controllers/`, `services/`, `models/`, `views/`) yang kemas, mudah diselenggara, dan menyokong *strict typing*.
* **GitHub Pages Ready:** Dioptimumkan untuk binaan aset statik pantas menggunakan **Vite** tanpa memerlukan pelayan PHP tradisional.
* **Zero Hardcoded Secrets:** Tiada *API key* atau kunci enkripsi disimpan dalam kod sumber—semua rahsia diuruskan melalui **GitHub Actions Secrets**.
* **Aliran SQLite3 Terenkripsi:** Sokongan penyulitan fail `.sqlite` semasa proses *workflow* CI/CD bagi melindungi integriti data.

---

## 📁 Struktur Projek

```text
laravel-git/
├── .github/
│   └── workflows/
│       └── deploy.yml        # Automasi build, enkripsi & deploy ke GitHub Pages
├── src/
│   ├── core/
│   │   ├── Router.ts         # Enjin penghalaan (routing)
│   │   └── EncryptionService.ts
│   ├── routes/
│   │   └── web.ts            # Definisi laluan URL aplikasi
│   ├── controllers/
│   │   └── HomeController.ts # Pengawal logik & paparan
│   ├── services/
│   │   └── SqliteService.ts  # Lapisan servis data SQLite3
│   ├── models/
│   │   └── RecordModel.ts    # Struktur model & skema data
│   ├── views/
│   │   └── HomeView.ts       # Komponen antaramuka pengguna
│   └── main.ts               # Titik masuk utama aplikasi
├── index.html
├── package.json
├── tsconfig.json
├── PRD.md
├── README.md
└── README-MY.md

```

---

## 🔐 Keselamatan & Pengurusan Rahsia

1. **GitHub Secrets:** Semua kunci sensitif (seperti kunci penyulitan pangkalan data) disimpan secara eksklusif di **Settings → Secrets and variables → Actions**.
2. **Pemisahan Persekitaran:** Penyulitan fail SQLite3 dilakukan di dalam persekitaran *runner* GitHub Actions yang terasing; tiada kunci nyahsulit ditanam secara terbuka ke dalam kod *client-side* awam di GitHub Pages.

---

## 🚀 Pemasangan & Pembangunan Tempatan

```bash
# 1. Klon repositori
git clone [https://github.com/username/laravel-git.git](https://github.com/username/laravel-git.git)
cd laravel-git

# 2. Pasang kebergantungan
npm install

# 3. Jalankan pelayan pembangunan tempatan
npm run dev

# 4. Bina aset produksi
npm run build

```

---

## 📄 Lesen

Projek ini dibangunkan di bawah lesen sumber terbuka
