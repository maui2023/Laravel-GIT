import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';

function readEnvExampleValue(key: string): string | undefined {
  const examplePath = path.resolve(process.cwd(), '.env.example');
  if (!fs.existsSync(examplePath)) {
    return undefined;
  }

  const lines = fs.readFileSync(examplePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match || match[1] !== key) {
      continue;
    }
    const rawValue = (match[2] ?? '').trim();
    return rawValue.replace(/^["']|["']$/g, '');
  }

  return undefined;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];
  const base = process.env.VITE_BASE_PATH ?? (repoName ? `/${repoName}/` : './');

  const mobileNavMode =
    process.env.VITE_MOBILE_NAV_MODE ??
    env.VITE_MOBILE_NAV_MODE ??
    readEnvExampleValue('VITE_MOBILE_NAV_MODE') ??
    'bottom-nav';

  return {
    base,
    define: {
      'import.meta.env.VITE_MOBILE_NAV_MODE': JSON.stringify(mobileNavMode),
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      emptyOutDir: true,
    },
  };
});
