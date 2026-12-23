import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const migrationPath = path.join(root, 'migrations', '0001_initial.sql');
const dbDir = path.join(root, 'database');
const dbPath = path.join(dbDir, 'laravel-git.sqlite');

if (!fs.existsSync(migrationPath)) {
  throw new Error(`Migration file not found: ${migrationPath}`);
}

fs.mkdirSync(dbDir, { recursive: true });
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

const sql = fs.readFileSync(migrationPath, 'utf8');
execFileSync('sqlite3', [dbPath], { input: sql, stdio: ['pipe', 'inherit', 'inherit'] });

console.log(`Built ready SQLite database at ${path.relative(root, dbPath)}`);
