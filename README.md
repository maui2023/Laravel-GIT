# Laravel-GIT

[Baca dalam Bahasa Melayu (README-MY.md)](README-MY.md)

**Laravel-GIT** is a modern **TypeScript** web framework inspired by **Laravel's** clean architectural patterns and developer experience (*Routes*, *Controllers*, *Services*, *Models*, *Views*), engineered specifically for static hosting on **GitHub Pages**, powered by **GitHub Actions** CI/CD, and integrated with an **encrypted SQLite3** workflow.

---

## ✨ Key Features

* **Laravel-Inspired Architecture (TypeScript):** Clean, modular directory structure (`routes/`, `controllers/`, `services/`, `models/`, `views/`) with strict typing and high maintainability.
* **GitHub Pages Ready:** Optimized for ultra-fast static asset bundling via **Vite** without requiring a traditional PHP server.
* **Zero Hardcoded Secrets:** No API keys or encryption keys are stored in source files—all sensitive credentials are managed exclusively through **GitHub Actions Secrets**.
* **Encrypted SQLite3 Workflow:** Supports encrypting `.sqlite` database artifacts during CI/CD execution to safeguard data integrity.

---

## 📁 Project Structure

```text
laravel-git/
├── .github/
│   └── workflows/
│       └── deploy.yml        # Automated build, encryption & GitHub Pages deployment
├── src/
│   ├── core/
│   │   ├── Router.ts         # Client-side routing engine
│   │   └── EncryptionService.ts
│   ├── routes/
│   │   └── web.ts            # Application route definitions
│   ├── controllers/
│   │   └── HomeController.ts # Request & view orchestration
│   ├── services/
│   │   └── SqliteService.ts  # SQLite3 data service layer
│   ├── models/
│   │   └── RecordModel.ts    # Data schemas & validation models
│   ├── views/
│   │   └── HomeView.ts       # UI view templates/components
│   └── main.ts               # Application entry point
├── index.html
├── package.json
├── tsconfig.json
├── PRD.md
├── README.md
└── README-MY.md

```

---

## 🔐 Security & Secret Management

1. **GitHub Secrets:** All sensitive keys (such as database encryption keys) are stored securely in **Settings → Secrets and variables → Actions**.
2. **Environment Isolation:** SQLite3 encryption runs strictly inside the isolated GitHub Actions runner environment. Decryption keys are never exposed or bundled into public client-side assets hosted on GitHub Pages.

---

## 🚀 Installation & Local Development

```bash
# 1. Clone the repository
git clone [https://github.com/username/laravel-git.git](https://github.com/username/laravel-git.git)
cd laravel-git

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev

# 4. Build production assets
npm run build

```

---

## 📄 License

This project is open-sourced
