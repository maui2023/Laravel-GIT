-- Laravel-GIT Cloudflare D1 / SQLite initial schema and seed data
-- Safe to run multiple times (idempotent CREATE/INSERT OR IGNORE).

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  bio TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_hash TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'encrypted', 'archived')),
  version TEXT NOT NULL DEFAULT '2027',
  encrypted_at_rest INTEGER NOT NULL DEFAULT 0 CHECK (encrypted_at_rest IN (0, 1)),
  tags TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_records_category ON records(category);

-- Default starter accounts (PBKDF2-SHA256, 100,000 iterations, random salt)
-- Admin login (/#/admin): username "admin", password "admin" — change in production!
-- Demo user login (/#/login): username "demo", password "demo" — change in production!
INSERT OR IGNORE INTO users (id, username, email, display_name, password_hash, role, bio, avatar_url, is_active, created_at, updated_at)
VALUES
  (
    1,
    'admin',
    'admin@laravel-git.local',
    'Administrator',
    'pbkdf2$100000$Z0TX+6FoLfBAhDQqc6ao6Q==$IGVCygiWMmX7ZgR4YXqJlBWiJRv5VMvD+xsfSaaR4mY=',
    'admin',
    'Default Laravel-GIT administrator account. Please update your password before deploying to production.',
    '',
    1,
    '2027-01-01 00:00:00',
    '2027-01-01 00:00:00'
  ),
  (
    2,
    'demo',
    'demo@laravel-git.local',
    'Demo User',
    'pbkdf2$100000$CSjdnPr6x7JGm9SQYXU3fg==$IsTg0Kas+fm2KPmTS83fq49QTybSsNfD0yeJ9JFH6E4=',
    'user',
    'Starter member account ready for testing the user dashboard and profile editor.',
    '',
    1,
    '2027-01-02 00:00:00',
    '2027-01-02 00:00:00'
  );

-- Starter framework records stored in SQLite / Cloudflare D1
INSERT OR IGNORE INTO records (id, slug, title, category, summary, status, version, encrypted_at_rest, tags, updated_at)
VALUES
  (
    1,
    'hash-router-engine',
    'Hash-Based Client Router',
    'Core',
    'Laravel-inspired route registration (Router.get) using window.location.hash so deep links work cleanly across Workers Static Assets and static hosts.',
    'active',
    '2027',
    0,
    '["router","hash-routing","spa"]',
    '2027-01-15'
  ),
  (
    2,
    'cloudflare-d1-database',
    'Cloudflare D1 SQLite Database',
    'Database',
    'Edge-native serverless SQLite database bound via env.DB with automatic idempotent schema initialization, parameterized queries, and migration files.',
    'active',
    '2027',
    0,
    '["cloudflare-d1","sqlite","migrations"]',
    '2027-01-18'
  ),
  (
    3,
    'mvc-controller-abstraction',
    'MVC Controller & View Layer',
    'Architecture',
    'Clean separation of routes/web.ts, controllers, services, models, and XSS-safe view templates in strict TypeScript.',
    'active',
    '2027',
    0,
    '["mvc","typescript","strict-mode"]',
    '2027-01-20'
  ),
  (
    4,
    'pbkdf2-auth-sessions',
    'PBKDF2 Auth & HttpOnly Sessions',
    'Security',
    'Web Crypto PBKDF2-SHA256 salted password hashing, timing-safe comparison, SHA-256 session tokens stored in D1, and HttpOnly cookies.',
    'encrypted',
    '2027',
    1,
    '["web-crypto","pbkdf2","sessions"]',
    '2027-01-22'
  ),
  (
    5,
    'user-management-crud',
    'Admin User Management CRUD',
    'Admin',
    'Complete create, read, update, deactivate, password reset, and delete workflow for managing users in /#/admin/dashboard.',
    'active',
    '2027',
    0,
    '["crud","admin","rbac"]',
    '2027-01-25'
  ),
  (
    6,
    'web-crypto-aes-gcm',
    'Web Crypto AES-GCM Sandbox',
    'Security',
    'Zero-hardcoded-secret browser cryptography helper using PBKDF2-SHA256 and AES-GCM for optional runtime passphrase verification.',
    'encrypted',
    '2027',
    1,
    '["web-crypto","aes-gcm","zero-secrets"]',
    '2027-01-28'
  );
