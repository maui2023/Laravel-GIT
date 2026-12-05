import {
  type AppMetadata,
  type DataMode,
  type MobileNavMode,
  type RecordItem,
  isValidRecord,
} from '../models/RecordModel';

const SAMPLE_RECORDS: readonly RecordItem[] = [
  {
    id: 1,
    slug: 'hash-router-engine',
    title: 'Hash-Based Client Router',
    category: 'Core',
    summary:
      'Laravel-inspired route registration (Router.get) using window.location.hash so deep links work seamlessly on GitHub Pages without server rewrites.',
    status: 'active',
    version: '2027',
    encryptedAtRest: false,
    updatedAt: '2027-01-15',
    tags: ['router', 'hash-routing', 'github-pages'],
  },
  {
    id: 2,
    slug: 'encrypted-sqlite-ci-artifact',
    title: 'Encrypted SQLite3 CI/CD Artifact',
    category: 'Security',
    summary:
      'Database files are encrypted inside isolated GitHub Actions runners using GitHub Secrets (SQLITE_ENCRYPTION_KEY) and never exposed to public client bundles.',
    status: 'encrypted',
    version: '2027',
    encryptedAtRest: true,
    updatedAt: '2027-01-18',
    tags: ['sqlite3', 'github-actions', 'secrets'],
  },
  {
    id: 3,
    slug: 'mvc-controller-abstraction',
    title: 'MVC Controller & View Layer',
    category: 'Architecture',
    summary:
      'Clean separation of routes/web.ts, HomeController, SqliteService, RecordModel, and XSS-safe HomeView templates in strict TypeScript.',
    status: 'active',
    version: '2027',
    encryptedAtRest: false,
    updatedAt: '2027-01-20',
    tags: ['mvc', 'typescript', 'strict-mode'],
  },
  {
    id: 4,
    slug: 'web-crypto-aes-gcm',
    title: 'Web Crypto AES-GCM Utility',
    category: 'Security',
    summary:
      'Zero-hardcoded-secret browser cryptography helper using PBKDF2-SHA256 and AES-GCM for optional runtime passphrase verification.',
    status: 'encrypted',
    version: '2027',
    encryptedAtRest: true,
    updatedAt: '2027-01-22',
    tags: ['web-crypto', 'aes-gcm', 'zero-secrets'],
  },
  {
    id: 5,
    slug: 'example-environment-sampler',
    title: 'Example Environment Data Sampler',
    category: 'Data',
    summary:
      'Async SqliteService abstraction preloaded with structured sample records for instant local preview and zero-config GitHub Pages landing pages.',
    status: 'active',
    version: '2027',
    encryptedAtRest: false,
    updatedAt: '2027-01-25',
    tags: ['example-env', 'sample-data', 'vite'],
  },
  {
    id: 6,
    slug: 'static-vite-bundler',
    title: 'GitHub Pages Static Vite Build',
    category: 'Deployment',
    summary:
      'Dynamic base path resolution for repository subpaths and lean production bundles deployed automatically via GitHub Pages Actions.',
    status: 'active',
    version: '2027',
    encryptedAtRest: false,
    updatedAt: '2027-01-28',
    tags: ['vite', 'ci-cd', 'static-hosting'],
  },
];

/**
 * Async data service abstracting SQLite3 / build-time JSON / sample data.
 * Uses Promise-based methods so upgrading to sql.js or static JSON requires
 * no changes in controllers.
 */
export class SqliteService {
  private readonly appName: string;
  private readonly version: string;
  private readonly dataMode: DataMode;
  private readonly mobileNavMode: MobileNavMode;
  private readonly tagline: string;

  constructor() {
    this.appName = import.meta.env.VITE_APP_NAME?.trim() || 'Laravel-GIT';
    this.version = import.meta.env.VITE_APP_VERSION?.trim() || '2027';
    this.dataMode = this.resolveDataMode(import.meta.env.VITE_DATA_MODE);
    this.mobileNavMode = this.resolveMobileNavMode(
      import.meta.env.VITE_MOBILE_NAV_MODE
    );
    this.tagline =
      import.meta.env.VITE_APP_TAGLINE?.trim() ||
      'Serverless Laravel-Inspired TypeScript Framework for GitHub Pages';
  }

  /**
   * Return validated sample or configured records asynchronously.
   */
  public async getAllRecords(): Promise<RecordItem[]> {
    return SAMPLE_RECORDS.filter(isValidRecord).map((record) => ({
      ...record,
      tags: [...record.tags],
    }));
  }

  /**
   * Find a single record by its numeric ID.
   */
  public async getRecordById(id: number): Promise<RecordItem | null> {
    if (!Number.isInteger(id) || id <= 0) {
      return null;
    }
    const records = await this.getAllRecords();
    return records.find((record) => record.id === id) ?? null;
  }

  /**
   * Filter records by title, category, summary, or tag.
   */
  public async searchRecords(query: string): Promise<RecordItem[]> {
    const normalized = query.trim().toLowerCase();
    const records = await this.getAllRecords();
    if (!normalized) {
      return records;
    }

    return records.filter(
      (record) =>
        record.title.toLowerCase().includes(normalized) ||
        record.category.toLowerCase().includes(normalized) ||
        record.summary.toLowerCase().includes(normalized) ||
        record.tags.some((tag) => tag.toLowerCase().includes(normalized))
    );
  }

  /**
   * Return application metadata for the current environment.
   */
  public async getMetadata(): Promise<AppMetadata> {
    const records = await this.getAllRecords();
    const encryptedRecords = records.filter((r) => r.encryptedAtRest).length;

    return {
      appName: this.appName,
      version: this.version,
      dataMode: this.dataMode,
      mobileNavMode: this.mobileNavMode,
      tagline: this.tagline,
      totalRecords: records.length,
      encryptedRecords,
    };
  }

  private resolveDataMode(rawMode: string | undefined): DataMode {
    if (rawMode === 'json' || rawMode === 'sqlite') {
      return rawMode;
    }
    return 'sample';
  }

  private resolveMobileNavMode(rawMode: string | undefined): MobileNavMode {
    if (rawMode?.trim().toLowerCase() === 'burger') {
      return 'burger';
    }
    return 'bottom-nav';
  }
}
