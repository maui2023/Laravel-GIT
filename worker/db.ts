import type { PublicRecord, RecordRow } from './types';

// Precomputed PBKDF2-SHA256 hashes (100,000 iterations, random salt)
// Default admin/admin for /#/admin and demo/demo for /#/login — change in production!
const SEED_USERS = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@laravel-git.local',
    displayName: 'Administrator',
    passwordHash:
      'pbkdf2$100000$Z0TX+6FoLfBAhDQqc6ao6Q==$IGVCygiWMmX7ZgR4YXqJlBWiJRv5VMvD+xsfSaaR4mY=',
    role: 'admin',
    bio: 'Default Laravel-GIT administrator account. Please update your password before deploying to production.',
    avatarUrl: '',
    isActive: 1,
    createdAt: '2027-01-01 00:00:00',
    updatedAt: '2027-01-01 00:00:00',
  },
  {
    id: 2,
    username: 'demo',
    email: 'demo@laravel-git.local',
    displayName: 'Demo User',
    passwordHash:
      'pbkdf2$100000$CSjdnPr6x7JGm9SQYXU3fg==$IsTg0Kas+fm2KPmTS83fq49QTybSsNfD0yeJ9JFH6E4=',
    role: 'user',
    bio: 'Starter member account ready for testing the user dashboard and profile editor.',
    avatarUrl: '',
    isActive: 1,
    createdAt: '2027-01-02 00:00:00',
    updatedAt: '2027-01-02 00:00:00',
  },
] as const;

const SEED_RECORDS = [
  {
    id: 1,
    slug: 'hash-router-engine',
    title: 'Hash-Based Client Router',
    category: 'Core',
    summary:
      'Laravel-inspired route registration (Router.get) using window.location.hash so deep links work cleanly across Workers Static Assets and static hosts.',
    status: 'active',
    version: '2027',
    encryptedAtRest: 0,
    tags: ['router', 'hash-routing', 'spa'],
    updatedAt: '2027-01-15',
  },
  {
    id: 2,
    slug: 'cloudflare-d1-database',
    title: 'Cloudflare D1 SQLite Database',
    category: 'Database',
    summary:
      'Edge-native serverless SQLite database bound via env.DB with automatic idempotent schema initialization, parameterized queries, and migration files.',
    status: 'active',
    version: '2027',
    encryptedAtRest: 0,
    tags: ['cloudflare-d1', 'sqlite', 'migrations'],
    updatedAt: '2027-01-18',
  },
  {
    id: 3,
    slug: 'mvc-controller-abstraction',
    title: 'MVC Controller & View Layer',
    category: 'Architecture',
    summary:
      'Clean separation of routes/web.ts, controllers, services, models, and XSS-safe view templates in strict TypeScript.',
    status: 'active',
    version: '2027',
    encryptedAtRest: 0,
    tags: ['mvc', 'typescript', 'strict-mode'],
    updatedAt: '2027-01-20',
  },
  {
    id: 4,
    slug: 'pbkdf2-auth-sessions',
    title: 'PBKDF2 Auth & HttpOnly Sessions',
    category: 'Security',
    summary:
      'Web Crypto PBKDF2-SHA256 salted password hashing, timing-safe comparison, SHA-256 session tokens stored in D1, and HttpOnly cookies.',
    status: 'encrypted',
    version: '2027',
    encryptedAtRest: 1,
    tags: ['web-crypto', 'pbkdf2', 'sessions'],
    updatedAt: '2027-01-22',
  },
  {
    id: 5,
    slug: 'user-management-crud',
    title: 'Admin User Management CRUD',
    category: 'Admin',
    summary:
      'Complete create, read, update, deactivate, password reset, and delete workflow for managing users in /#/admin/dashboard.',
    status: 'active',
    version: '2027',
    encryptedAtRest: 0,
    tags: ['crud', 'admin', 'rbac'],
    updatedAt: '2027-01-25',
  },
  {
    id: 6,
    slug: 'web-crypto-aes-gcm',
    title: 'Web Crypto AES-GCM Sandbox',
    category: 'Security',
    summary:
      'Zero-hardcoded-secret browser cryptography helper using PBKDF2-SHA256 and AES-GCM for optional runtime passphrase verification.',
    status: 'encrypted',
    version: '2027',
    encryptedAtRest: 1,
    tags: ['web-crypto', 'aes-gcm', 'zero-secrets'],
    updatedAt: '2027-01-28',
  },
] as const;

let schemaReadyPromise: Promise<void> | null = null;

async function initializeDatabase(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare(`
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
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token_hash TEXT NOT NULL UNIQUE,
        user_id INTEGER NOT NULL,
        expires_at TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `),
    db.prepare(
      'CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)'
    ),
    db.prepare(
      'CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at)'
    ),
    db.prepare(`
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
      )
    `),
    db.prepare(
      'CREATE INDEX IF NOT EXISTS idx_records_category ON records(category)'
    ),
  ]);

  const userCount = await db
    .prepare('SELECT COUNT(*) AS count FROM users')
    .first<{ count: number }>();

  if ((userCount?.count ?? 0) === 0) {
    await db.batch(
      SEED_USERS.map((u) =>
        db
          .prepare(
            `INSERT OR IGNORE INTO users
             (id, username, email, display_name, password_hash, role, bio, avatar_url, is_active, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            u.id,
            u.username,
            u.email,
            u.displayName,
            u.passwordHash,
            u.role,
            u.bio,
            u.avatarUrl,
            u.isActive,
            u.createdAt,
            u.updatedAt
          )
      )
    );
  }

  const recordCount = await db
    .prepare('SELECT COUNT(*) AS count FROM records')
    .first<{ count: number }>();

  if ((recordCount?.count ?? 0) === 0) {
    await db.batch(
      SEED_RECORDS.map((r) =>
        db
          .prepare(
            `INSERT OR IGNORE INTO records
             (id, slug, title, category, summary, status, version, encrypted_at_rest, tags, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            r.id,
            r.slug,
            r.title,
            r.category,
            r.summary,
            r.status,
            r.version,
            r.encryptedAtRest,
            JSON.stringify(r.tags),
            r.updatedAt
          )
      )
    );
  }
}

/**
 * Guarantee that D1 schema and default seed data exist.
 * Idempotent and cached per Worker isolate (resets on failure so transient errors retry).
 */
export async function ensureDatabaseReady(db: D1Database): Promise<void> {
  if (!schemaReadyPromise) {
    schemaReadyPromise = initializeDatabase(db).catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

export function toPublicRecord(row: RecordRow): PublicRecord {
  let tags: string[] = [];
  try {
    const parsed: unknown = JSON.parse(row.tags);
    if (Array.isArray(parsed)) {
      tags = parsed.filter((t): t is string => typeof t === 'string');
    }
  } catch {
    tags = [];
  }

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    summary: row.summary,
    status: row.status,
    version: row.version,
    encryptedAtRest: row.encrypted_at_rest === 1,
    tags,
    updatedAt: row.updated_at,
  };
}
