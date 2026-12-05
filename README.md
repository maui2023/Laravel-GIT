# Laravel-GIT

[Baca dalam Bahasa Melayu (README-MY.md)](README-MY.md)

**Laravel-GIT** is a modern **TypeScript** web framework inspired by **Laravel's** clean architectural patterns and developer experience (*Routes*, *Controllers*, *Services*, *Models*, *Views*), engineered specifically for static hosting on **GitHub Pages**, powered by **GitHub Actions** CI/CD, ready as a **Progressive Web App (PWA)**, and integrated with an **encrypted SQLite3** workflow.

🌐 **Live Demo:** [https://maui2023.github.io/Laravel-GIT](https://maui2023.github.io/Laravel-GIT)

---

## ✨ Key Features

* **Laravel-Inspired MVC Architecture (TypeScript):** Clean, modular directory structure (`routes/`, `controllers/`, `services/`, `models/`, `views/`) with strict TypeScript checking and hash-based routing (`#/`).
* **Bootstrap-Style Custom CSS UI (Zero External CSS Frameworks):** Crisp light-mode-first interface built with pure custom CSS (without importing Bootstrap CSS), complete with a **Dark / Light Mode** icon toggle saved in `localStorage`.
* **Responsive Sticky Navigation & Configurable Mobile Bar:**
  * **Desktop (`≥ 768px`):** Sticky top header menu and sticky bottom footer.
  * **Mobile (`< 768px`):** Sticky top header with **Bottom Navigation Bar** (`bottom-nav`, default icon bar) or **Animated Burger Dropdown Menu** (`burger`), switchable via `VITE_MOBILE_NAV_MODE` in `.env` / `.env.example`.
* **PWA Ready:** Includes `manifest.webmanifest`, offline-capable service worker (`sw.js`), square PNG app icons (`192×192`, `512×512`, `180×180`), and relative `./` paths compatible with GitHub Pages subpaths.
* **GitHub Pages Ready:** Optimized for ultra-fast static asset bundling via **Vite** without requiring a traditional PHP server.
* **Zero Hardcoded Secrets & Encrypted SQLite3 Workflow:** Sensitive credentials stay exclusively in **GitHub Actions Secrets** (`SQLITE_ENCRYPTION_KEY`) to encrypt `.sqlite` artifacts inside isolated CI runners—never bundled into `dist/`.

---

## 📁 Project Structure

```text
laravel-git/
├── .github/
│   └── workflows/
│       └── deploy.yml              # Automated build, encryption & GitHub Pages deployment
├── public/
│   ├── icons/
│   │   ├── apple-touch-icon.png    # 180x180 iOS touch icon
│   │   ├── icon-192.png            # 192x192 PWA icon
│   │   └── icon-512.png            # 512x512 PWA & maskable icon
│   ├── manifest.webmanifest        # PWA web app manifest
│   └── sw.js                       # Service worker for offline shell & asset caching
├── src/
│   ├── assets/
│   │   ├── laravel-hero.jpg        # Landing page hero banner
│   │   └── laravel-logo.webp       # Navbar & favicon brand logo
│   ├── controllers/
│   │   └── HomeController.ts       # Request & view orchestration
│   ├── core/
│   │   ├── EncryptionService.ts    # Client-side Web Crypto AES-GCM sandbox
│   │   └── Router.ts               # Hash-based client-side routing engine
│   ├── models/
│   │   └── RecordModel.ts          # Data schemas & runtime validators
│   ├── routes/
│   │   └── web.ts                  # Application route definitions
│   ├── services/
│   │   └── SqliteService.ts        # Async data & environment service layer
│   ├── styles/
│   │   └── main.css                # Pure custom Bootstrap-inspired light/dark CSS
│   ├── views/
│   │   └── HomeView.ts             # XSS-safe UI view templates & shell controls
│   ├── main.ts                     # Application bootstrap & service worker registration
│   └── vite-env.d.ts               # Vite environment typings
├── .env.example                    # Example environment configuration
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
└── README-MY.md
```

---

## ⚙️ Environment Configuration (`.env.example`)

Copy `.env.example` to `.env` (or edit `.env.example` directly for `VITE_MOBILE_NAV_MODE`) to customize the application:

```dotenv
VITE_APP_NAME="Laravel-GIT"
VITE_APP_VERSION="2027"
VITE_DATA_MODE="sample"
VITE_APP_TAGLINE="Serverless Laravel-Inspired TypeScript Framework for GitHub Pages"
# Mobile navigation mode: "bottom-nav" (default mobile bottom icon menu) | "burger" (animated dropdown)
VITE_MOBILE_NAV_MODE="bottom-nav"
```

* `VITE_MOBILE_NAV_MODE="bottom-nav"` *(Default)*: Uses an icon-based bottom navigation bar on mobile (`< 768px`) while keeping the sticky top header and sticky desktop footer.
* `VITE_MOBILE_NAV_MODE="burger"`: Uses a collapsible animated burger dropdown menu in the top header on mobile (`< 768px`).

---

## 🔐 Security & Secret Management

1. **GitHub Secrets:** All sensitive keys (such as `SQLITE_ENCRYPTION_KEY`) are stored securely in **Settings → Secrets and variables → Actions**.
2. **Environment Isolation:** SQLite3 encryption runs strictly inside the isolated GitHub Actions runner environment. Decryption keys are never exposed or bundled into public client-side assets hosted on GitHub Pages.

---

## 🚀 Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/maui2023/Laravel-GIT.git
cd Laravel-GIT

# 2. (Optional) Create local environment config
cp .env.example .env

# 3. Install dependencies
npm install

# 4. Start the local development server
npm run dev

# 5. Typecheck and build production assets
npm run typecheck
npm run build

# 6. Preview production build locally (including PWA service worker)
npm run preview
```

---

## 📄 License

This project is open-sourced under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE) ([GitHub GPL-3.0](https://github.com/maui2023/Laravel-GIT?tab=GPL-3.0-1-ov-file)).
