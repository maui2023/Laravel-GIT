# Laravel-GIT

[Baca dalam Bahasa Melayu (README-MY.md)](README-MY.md)

**Laravel-GIT** is a modern **TypeScript** starter kit inspired by **Laravel's** clean MVC architecture (*Routes*, *Controllers*, *Services*, *Models*, *Views*), powered by **Cloudflare Workers + D1 (SQLite)**, ready as a **Progressive Web App (PWA)**, and pre-configured so anyone who clones this repository immediately gets a working website, seeded SQLite/D1 data, authentication, admin user management CRUD, and profile editing dashboards.

---

## ✨ Key Features

* **Cloudflare D1 (SQLite) Ready Out of the Box:**
  * Automatic idempotent schema creation & seeding inside [`worker/db.ts`](worker/db.ts) on first request — zero manual setup required after cloning.
  * SQL migration schema & seed file at [`migrations/0001_initial.sql`](migrations/0001_initial.sql).
  * Pre-built SQLite database ready to inspect at [`database/laravel-git.sqlite`](database/laravel-git.sqlite) (rebuild anytime with `npm run db:sqlite`).
* **Laravel-Inspired MVC Architecture (Strict TypeScript):**
  * Clean frontend layers (`routes/`, `controllers/`, `services/`, `models/`, `views/`) paired with a Cloudflare Worker REST API (`worker/`).
* **Authentication & Role-Based Access Control (RBAC):**
  * Dedicated **Admin Portal** at `/#/admin` (`admin` / `admin` by default).
  * Dedicated **User Portal** at `/#/login` (`demo` / `demo` by default, plus self-service account registration).
  * Passwords stored with salted **PBKDF2-SHA256** (100,000 iterations) and verified with timing-safe comparison.
  * Sessions use cryptographically random tokens hashed with SHA-256 in D1 and sent via **`HttpOnly; SameSite=Lax`** cookies.
* **Admin Dashboard & Simple User Management CRUD:**
  * Overview metrics from Cloudflare D1 (Total Users, Active Accounts, Administrators, D1 Records).
  * Full **Create, Read, Update, Search/Filter by role, Enable/Disable, Password Reset, and Delete** user management in `/#/admin/users`.
  * Built-in guards prevent deleting or disabling your own active admin account or removing the last active administrator.
* **Dashboards & Edit Profile for Both Admin and User:**
  * Admins manage their profile at `/#/admin/profile`.
  * Members view their dashboard at `/#/dashboard` and edit their profile (display name, email, avatar URL, bio, optional password change) at `/#/profile`.
* **Light / Dark Mode & Responsive Navigation:**
  * Pure custom Bootstrap-inspired CSS (zero external CSS frameworks) with persistent light/dark toggle.
  * Desktop sticky header/footer and configurable mobile bar (`VITE_MOBILE_NAV_MODE="bottom-nav"` or `"burger"`).
* **PWA Ready:** Includes `manifest.webmanifest`, offline shell caching (`sw.js`, automatically bypassing `/api/*`), and square PNG icons.

---

## 🔐 Default Starter Credentials

| Portal | Route | Default Username | Default Password | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Admin Portal** | `/#/admin` | `admin` | `admin` | `admin` |
| **User Portal** | `/#/login` | `demo` | `demo` | `user` |

> **Security Reminder:** These default credentials exist strictly for local starter convenience. Change the `admin` password (and remove or update `demo`) via Profile / User Management before deploying publicly.

---

## 🚀 Quick Start (Clone & Run)

Requires **Node.js 22.19+** and **npm**.

```bash
# 1. Clone the repository
git clone https://github.com/maui2023/Laravel-GIT.git
cd Laravel-GIT

# 2. (Optional) Copy environment config
cp .env.example .env

# 3. Install dependencies
npm install

# 4. Start local full-stack dev server (Vite + Cloudflare Worker + local D1 SQLite)
npm run dev
```

Open the printed local URL (default `http://localhost:5173/`):
* Landing page: `http://localhost:5173/#/`
* Admin Login: `http://localhost:5173/#/admin` (`admin` / `admin`)
* User Login: `http://localhost:5173/#/login` (`demo` / `demo`)

Local D1 SQLite data persists automatically in `.cloudflare/state/` across restarts.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite + Cloudflare Worker + local D1 dev server with HMR |
| `npm run typecheck` | Typecheck both frontend (`tsconfig.json`) and Worker (`tsconfig.worker.json`) |
| `npm run build` | Typecheck and build both Worker bundle and static client assets |
| `npm run preview` | Preview the production build locally inside the Workers runtime (`workerd`) |
| `npm run deploy` | Deploy the Worker + static assets + D1 binding with `cf deploy` |
| `npm run cf:types` | Generate `.cloudflare/types/index.d.ts` binding types from `cloudflare.config.ts` |
| `npm run db:sqlite` | Rebuild `database/laravel-git.sqlite` from `migrations/0001_initial.sql` |

---

## 🧭 Frontend Routes (`src/routes/web.ts`)

| Route | Access | Description |
| :--- | :--- | :--- |
| `/#/` | Public | Landing page, starter portal cards, live D1 metrics & records |
| `/#/features` | Public | MVC + Cloudflare D1 architecture overview |
| `/#/records` | Public | Searchable records explorer powered by D1 |
| `/#/records/:id` | Public | Single record detail view |
| `/#/security` | Public | Security boundary & client-side Web Crypto AES-GCM sandbox |
| `/#/admin` | Public | Admin login page (default `admin` / `admin`) |
| `/#/admin/dashboard` | Admin | Admin overview metrics & recent accounts |
| `/#/admin/users` | Admin | Full User Management CRUD (search, filter, add, edit, disable, delete) |
| `/#/admin/profile` | Admin | Admin profile view & Edit Profile / Change Password |
| `/#/login` | Public | User login & account registration page (demo `demo` / `demo`) |
| `/#/dashboard` | User/Admin | Member dashboard overview |
| `/#/profile` | User/Admin | Edit Profile & Change Password for the signed-in user |

---

## 🔌 Cloudflare Worker API (`worker/index.ts`)

| Method & Path | Access | Description |
| :--- | :--- | :--- |
| `GET /api/health` | Public | Health check & D1 row counts (`users`, `records`) |
| `GET /api/stats` | Public / Admin | Public record counts; includes user counts when signed in as admin |
| `GET /api/records?q=` | Public | List/search records from D1 |
| `GET /api/records/:id` | Public | Fetch single record by ID |
| `POST /api/auth/login` | Public | Sign in (`{ username, password, portal }`), sets `HttpOnly` cookie |
| `POST /api/auth/register` | Public | Register a new `user` account and sign in |
| `POST /api/auth/logout` | Public | Delete session in D1 and clear cookie |
| `GET /api/auth/me` | Public | Return current authenticated user or `{ user: null }` |
| `GET /api/profile` | Authenticated | Return current authenticated user profile (`401` if signed out) |
| `PUT /api/profile` | Authenticated | Update display name, email, avatar URL, bio, and optional password |
| `GET /api/admin/users` | Admin | List/search/filter users (`?q=&role=`) |
| `POST /api/admin/users` | Admin | Create a new user account |
| `PUT /api/admin/users/:id` | Admin | Update user details, role, status, or reset password |
| `DELETE /api/admin/users/:id` | Admin | Delete a user account and revoke all of its sessions |

---

## ☁️ Deploying to Cloudflare Workers + D1

1. Sign in with the Cloudflare CLI (`cf`):
   ```bash
   npx cf auth login
   ```
2. Create a remote D1 database:
   ```bash
   npx cf d1 create --name laravel-git-db
   ```
   Copy the returned `uuid`.
3. Apply the schema & starter seed migration to your remote D1 database:
   ```bash
   npx cf d1 migrations apply <DATABASE_UUID>
   ```
4. Set `CLOUDFLARE_D1_DATABASE_ID` (or put the `id` in `cloudflare.config.ts`) and deploy:
   ```bash
   CLOUDFLARE_D1_DATABASE_ID=<DATABASE_UUID> npm run build
   CLOUDFLARE_D1_DATABASE_ID=<DATABASE_UUID> npm run deploy
   ```
   *(Even if you deploy against an empty D1 database, the Worker also auto-initializes the schema and starter data safely on first request.)*

---

## 📁 Project Structure

```text
laravel-git/
├── database/
│   └── laravel-git.sqlite        # Ready-to-inspect SQLite database built from migrations
├── migrations/
│   └── 0001_initial.sql          # Cloudflare D1 / SQLite schema + PBKDF2 seeded accounts & records
├── scripts/
│   └── build-sqlite.mjs          # Rebuilds database/laravel-git.sqlite via sqlite3 CLI
├── worker/
│   ├── auth.ts                   # PBKDF2-SHA256 hashing, timing-safe compare, D1 HttpOnly sessions
│   ├── db.ts                     # Idempotent D1 schema initializer & seed loader
│   ├── index.ts                  # Worker REST API (/api/*) router
│   ├── types.ts                  # Worker Env & D1 row types
│   └── validation.ts             # Input validators
├── src/
│   ├── controllers/
│   │   ├── AuthController.ts     # /#/admin and /#/login controllers
│   │   ├── DashboardController.ts# Admin CRUD & User dashboard/profile controllers
│   │   └── HomeController.ts     # Public landing, records, architecture, security
│   ├── core/
│   │   ├── EncryptionService.ts  # Browser Web Crypto AES-GCM sandbox
│   │   └── Router.ts             # Hash-based router with scroll-to-top
│   ├── models/
│   │   ├── RecordModel.ts
│   │   └── UserModel.ts
│   ├── routes/
│   │   └── web.ts                # Laravel-style route definitions
│   ├── services/
│   │   ├── AuthService.ts        # Session & profile API client
│   │   ├── SqliteService.ts      # D1 records & stats API client
│   │   └── UserService.ts        # Admin user management CRUD API client
│   ├── styles/
│   │   └── main.css              # Custom Bootstrap-inspired light/dark CSS
│   ├── views/
│   │   ├── AuthView.ts           # /#/admin & /#/login templates
│   │   ├── DashboardView.ts      # Admin CRUD table/modals & Edit Profile views
│   │   ├── HomeView.ts           # Shared app shell & public views
│   │   └── ViewHelpers.ts        # XSS escaping, avatars, formatting
│   └── main.ts                   # App bootstrap
├── cloudflare.config.ts          # Cloudflare CLI (cf) Worker, D1, SPA assets & observability config
├── tsconfig.json                 # Frontend TypeScript config
├── tsconfig.worker.json          # Worker TypeScript config
└── vite.config.ts                # Vite 7 + @cloudflare/vite-plugin v2 config
```

---

## 📄 License

This project is open-sourced under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE).
