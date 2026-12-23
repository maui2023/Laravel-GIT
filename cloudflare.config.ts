import { bindings, defineConfig } from 'cf/config';

const d1DatabaseId = process.env.CLOUDFLARE_D1_DATABASE_ID?.trim();

export default defineConfig({
  worker: {
    name: 'laravel-git',
    entrypoint: './worker/index.ts',
    compatibilityDate: '2026-12-23',
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
      issues: { enabled: true },
    },
    env: {
      DB: bindings.d1({
        name: 'laravel-git-db',
        ...(d1DatabaseId ? { id: d1DatabaseId } : {}),
      }),
    },
  },
});
