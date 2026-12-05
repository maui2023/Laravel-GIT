import laravelHeroUrl from '../assets/laravel-hero.jpg';
import laravelLogoUrl from '../assets/laravel-logo.webp';
import { type AppMetadata, type RecordItem } from '../models/RecordModel';

export interface CryptoDemoHandlers {
  onEncryptTest: (plaintext: string, passphrase: string) => Promise<string>;
}

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'laravel-git-theme';

const MOON_ICON_SVG = `
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M6 .278a.77.77 0 0 1 .08.858 7.2 7.2 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277q.792-.001 1.533-.16a.79.79 0 0 1 .81.316.73.73 0 0 1-.031.893A8.35 8.35 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.75.75 0 0 1 6 .278"/>
  </svg>
`;

const SUN_ICON_SVG = `
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0m0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13m8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5M3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8m10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0m-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0m9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707M4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708"/>
  </svg>
`;

interface NavItemConfig {
  path: string;
  label: string;
  shortLabel: string;
  iconSvg: string;
}

const NAV_ITEMS: readonly NavItemConfig[] = [
  {
    path: '/',
    label: 'Home',
    shortLabel: 'Home',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z"/>
      </svg>
    `,
  },
  {
    path: '/features',
    label: 'Architecture',
    shortLabel: 'Architecture',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8.235 1.559a.5.5 0 0 0-.47 0l-7.5 4a.5.5 0 0 0 0 .882L3.188 8 .264 9.559a.5.5 0 0 0 0 .882l7.5 4a.5.5 0 0 0 .47 0l7.5-4a.5.5 0 0 0 0-.882L12.813 8l2.922-1.559a.5.5 0 0 0 0-.882zm3.515 7.008L14.438 10 8 13.433 1.562 10 4.25 8.567l3.515 1.874a.5.5 0 0 0 .47 0zM8 9.433 1.562 6 8 2.567 14.438 6z"/>
      </svg>
    `,
  },
  {
    path: '/records',
    label: 'Sample Records',
    shortLabel: 'Records',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M4.318 2.687C5.234 2.271 6.536 2 8 2s2.766.27 3.682.687C12.644 3.125 13 3.627 13 4c0 .374-.356.875-1.318 1.313C10.766 5.729 9.464 6 8 6s-2.766-.27-3.682-.687C3.356 4.875 3 4.373 3 4c0-.374.356-.875 1.318-1.313M13 5.698V7c0 .374-.356.875-1.318 1.313C10.766 8.729 9.464 9 8 9s-2.766-.27-3.682-.687C3.356 7.875 3 7.373 3 7V5.698c.271.202.58.378.904.525C4.978 6.711 6.427 7 8 7s3.022-.289 4.096-.777A4.9 4.9 0 0 0 13 5.698M14 4c0-1.007-.875-1.755-1.904-2.223C11.022 1.289 9.573 1 8 1s-3.022.289-4.096.777C2.875 2.245 2 2.993 2 4v9c0 1.007.875 1.755 1.904 2.223C4.978 15.71 6.427 16 8 16s3.022-.289 4.096-.777C13.125 14.755 14 14.007 14 13zm-1 4.698V10c0 .374-.356.875-1.318 1.313C10.766 11.729 9.464 12 8 12s-2.766-.27-3.682-.687C3.356 10.875 3 10.373 3 10V8.698c.271.202.58.378.904.525C4.978 9.71 6.427 10 8 10s3.022-.289 4.096-.777A4.9 4.9 0 0 0 13 8.698m0 3V13c0 .374-.356.875-1.318 1.313C10.766 14.729 9.464 15 8 15s-2.766-.27-3.682-.687C3.356 13.875 3 13.373 3 13v-1.302c.271.202.58.378.904.525C4.978 12.71 6.427 13 8 13s3.022-.289 4.096-.777c.324-.147.633-.323.904-.525"/>
      </svg>
    `,
  },
  {
    path: '/security',
    label: 'Security',
    shortLabel: 'Security',
    iconSvg: `
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M5.338 1.59a61 61 0 0 0-2.837.856.48.48 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.7 10.7 0 0 0 2.287 2.233c.346.244.652.42.893.533q.18.085.293.118a1 1 0 0 0 .101.025 1 1 0 0 0 .1-.025q.114-.034.294-.118c.24-.113.547-.29.893-.533a10.7 10.7 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.8 11.8 0 0 1-2.517 2.453 7 7 0 0 1-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7 7 0 0 1-1.048-.625 11.8 11.8 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 63 63 0 0 1 5.072.56"/>
        <path d="M10.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0"/>
      </svg>
    `,
  },
];

/**
 * View layer responsible for rendering XSS-safe HTML templates for Laravel-GIT.
 */
export class HomeView {
  private readonly root: HTMLElement;
  private isMobileNavOpen = false;
  private shellMounted = false;
  private globalListenersAttached = false;

  constructor(root: HTMLElement) {
    this.root = root;
    this.applyTheme(this.readSavedTheme(), false);
  }

  /**
   * Render the Laravel-GIT 2027 Landing Page.
   */
  public renderLanding(metadata: AppMetadata, records: RecordItem[]): void {
    const previewRecords = records.slice(0, 3);
    const content = `
      <section class="hero-panel">
        <div>
          <span class="hero-kicker">
            Serverless Static MVC &middot; Mode: ${this.escapeHtml(metadata.dataMode)}
          </span>
          <h1 class="hero-title">
            ${this.escapeHtml(metadata.appName)} ${this.escapeHtml(metadata.version)}
          </h1>
          <p class="hero-lead">
            ${this.escapeHtml(metadata.tagline)}. Built with strict TypeScript,
            hash-based routing for GitHub Pages, and an encrypted SQLite3 CI/CD boundary.
          </p>
          <div class="btn-group-row">
            <a class="btn btn-primary" href="#/records">Explore Sample Records</a>
            <a class="btn btn-outline-secondary" href="#/features">View Architecture</a>
            <a class="btn btn-outline-secondary" href="#/security">Security Boundary</a>
          </div>
        </div>

        <figure class="hero-media">
          <img
            class="hero-banner-img"
            src="${laravelHeroUrl}"
            alt="Laravel-GIT framework banner"
            width="1280"
            height="720"
          />
        </figure>
      </section>

      <section class="stats-grid" aria-label="Framework summary">
        <div class="stat-card">
          <div class="stat-label">Release Version</div>
          <div class="stat-value">${this.escapeHtml(metadata.version)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Data Mode</div>
          <div class="stat-value">${this.escapeHtml(metadata.dataMode)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Sample Records</div>
          <div class="stat-value">${metadata.totalRecords}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Encrypted at Rest</div>
          <div class="stat-value">${metadata.encryptedRecords}</div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h2>Declarative Laravel-Style Routing</h2>
            <p class="page-subtitle">Define hash routes cleanly in TypeScript with zero server configuration.</p>
          </div>
        </div>
        <div class="code-panel">
          <div class="code-panel-header">
            <span>src/routes/web.ts</span>
            <span>TypeScript</span>
          </div>
          <pre><code>router.get('/', () =&gt; controller.index());
router.get('/features', () =&gt; controller.features());
router.get('/records', ({ query }) =&gt;
  controller.records(query.get('q') ?? '')
);
router.get('/records/:id', ({ params }) =&gt;
  controller.showRecord(params.id ?? '')
);
router.get('/security', () =&gt; controller.security());</code></pre>
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h2>Core Architecture Highlights</h2>
            <p class="page-subtitle">Familiar Laravel patterns compiled into a zero-server Vite bundle.</p>
          </div>
        </div>
        <div class="grid-3">
          <article class="card">
            <div class="card-header">
              <span>Routing</span>
              <span class="badge badge-primary">Router.ts</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Hash-Based Routing</h3>
              <p class="card-text">
                Uses <code>window.location.hash</code> (<code>#/</code>) so every route and deep link
                works natively on GitHub Pages without server-side rewrites.
              </p>
            </div>
          </article>
          <article class="card">
            <div class="card-header">
              <span>Data Layer</span>
              <span class="badge badge-primary">SqliteService.ts</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Example Environment Ready</h3>
              <p class="card-text">
                Preloaded with validated sample records out-of-the-box via async Promises, ready to
                upgrade to build-time JSON or WebAssembly SQLite.
              </p>
            </div>
          </article>
          <article class="card">
            <div class="card-header">
              <span>Security</span>
              <span class="badge badge-warning">GitHub Secrets</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">Zero Hardcoded Secrets</h3>
              <p class="card-text">
                SQLite3 encryption runs exclusively in GitHub Actions runners via
                <code>\${{ secrets.SQLITE_ENCRYPTION_KEY }}</code>&mdash;never in <code>dist/</code>.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section class="section-block">
        <div class="section-heading-row">
          <div>
            <h2>Sample Records Preview</h2>
            <p class="page-subtitle">Served asynchronously by <code>SqliteService</code> using <code>RecordModel</code> validation.</p>
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/records">View All (${metadata.totalRecords})</a>
        </div>
        <div class="grid-3">
          ${previewRecords.map((record) => this.renderRecordCard(record)).join('')}
        </div>
      </section>
    `;

    this.renderShell(metadata, '/', content);
  }

  /**
   * Render the MVC Architecture & Features page.
   */
  public renderFeatures(metadata: AppMetadata): void {
    const modules = [
      {
        layer: 'Routing',
        file: 'src/core/Router.ts + src/routes/web.ts',
        desc: 'Maps hash URLs and dynamic parameters (:id) to controller actions with 404 fallback.',
      },
      {
        layer: 'Controller',
        file: 'src/controllers/HomeController.ts',
        desc: 'Orchestrates async data fetching from SqliteService and delegates rendering to HomeView.',
      },
      {
        layer: 'Model',
        file: 'src/models/RecordModel.ts',
        desc: 'Defines strict TypeScript interfaces (RecordItem, AppMetadata) and runtime schema validators.',
      },
      {
        layer: 'Service',
        file: 'src/services/SqliteService.ts',
        desc: 'Abstracts data access in sample/json/sqlite modes using Promise-based APIs.',
      },
      {
        layer: 'Cryptography',
        file: 'src/core/EncryptionService.ts',
        desc: 'Provides browser Web Crypto API (AES-GCM + PBKDF2) utilities with zero embedded keys.',
      },
      {
        layer: 'View',
        file: 'src/views/HomeView.ts',
        desc: 'Renders responsive HTML templates with strict HTML escaping on all dynamic values.',
      },
    ];

    const content = `
      <div class="page-header">
        <div>
          <h1>Laravel-GIT ${this.escapeHtml(metadata.version)} Architecture</h1>
          <p class="page-subtitle">Modular TypeScript layers modeled after Laravel's MVC workflow.</p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="grid-2">
        ${modules
          .map(
            (mod) => `
          <article class="card">
            <div class="card-header">
              <span class="badge badge-primary">${this.escapeHtml(mod.layer)}</span>
              <code>${this.escapeHtml(mod.file)}</code>
            </div>
            <div class="card-body">
              <h2 class="card-title">${this.escapeHtml(mod.layer)} Layer</h2>
              <p class="card-text">${this.escapeHtml(mod.desc)}</p>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `;

    this.renderShell(metadata, '/features', content);
  }

  /**
   * Render the searchable Sample Records Explorer page.
   */
  public renderRecords(
    metadata: AppMetadata,
    records: RecordItem[],
    searchQuery: string,
    onSearch: (nextQuery: string) => void
  ): void {
    const content = `
      <div class="page-header">
        <div>
          <h1>Sample Records Explorer</h1>
          <p class="page-subtitle">
            Showing ${records.length} of ${metadata.totalRecords} validated records in
            <code>${this.escapeHtml(metadata.dataMode)}</code> mode.
          </p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="toolbar">
        <input
          id="record-search-input"
          class="form-control"
          type="search"
          placeholder="Filter by title, category, or tag..."
          value="${this.escapeHtml(searchQuery)}"
          aria-label="Filter sample records"
        />
      </div>

      ${
        records.length === 0
          ? `<div class="alert alert-warning">No sample records matched "<strong>${this.escapeHtml(searchQuery)}</strong>".</div>`
          : `<div class="grid-3">${records.map((r) => this.renderRecordCard(r)).join('')}</div>`
      }
    `;

    this.renderShell(metadata, '/records', content);

    const searchInput = this.root.querySelector<HTMLInputElement>(
      '#record-search-input'
    );
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        onSearch(searchInput.value);
      });
    }
  }

  /**
   * Render a single record detail view.
   */
  public renderRecordDetail(
    metadata: AppMetadata,
    record: RecordItem | null,
    requestedId: string
  ): void {
    const content = record
      ? `
      <nav aria-label="Breadcrumb">
        <ol class="breadcrumb">
          <li><a href="#/">Home</a></li>
          <li aria-hidden="true">/</li>
          <li><a href="#/records">Sample Records</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Record #${record.id}</li>
        </ol>
      </nav>

      <div class="page-header">
        <div>
          <h1>${this.escapeHtml(record.title)}</h1>
          <p class="page-subtitle">Record #${record.id} &middot; Slug: <code>${this.escapeHtml(record.slug)}</code></p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/records">Back to Records</a>
      </div>

      <article class="card">
        <div class="card-header">
          <span class="badge ${record.status === 'encrypted' ? 'badge-warning' : 'badge-success'}">
            ${this.escapeHtml(record.status)}
          </span>
          <span>${this.escapeHtml(record.category)}</span>
        </div>
        <div class="card-body">
          <p>${this.escapeHtml(record.summary)}</p>
          <dl class="meta-grid">
            <div class="meta-item">
              <dt>Version</dt>
              <dd>${this.escapeHtml(record.version)}</dd>
            </div>
            <div class="meta-item">
              <dt>Updated</dt>
              <dd>${this.escapeHtml(record.updatedAt)}</dd>
            </div>
            <div class="meta-item">
              <dt>Encrypted at Rest</dt>
              <dd>${record.encryptedAtRest ? 'Yes (CI Runner)' : 'No'}</dd>
            </div>
            <div class="meta-item">
              <dt>Slug</dt>
              <dd><code>${this.escapeHtml(record.slug)}</code></dd>
            </div>
          </dl>
        </div>
        <div class="card-footer">
          <div class="tag-list">
            ${record.tags.map((tag) => `<span class="tag">#${this.escapeHtml(tag)}</span>`).join('')}
          </div>
        </div>
      </article>
    `
      : `
      <div class="alert alert-warning">
        Record <strong>#${this.escapeHtml(requestedId)}</strong> was not found.
        <div style="margin-top: 0.75rem;">
          <a class="btn btn-outline-secondary btn-sm" href="#/records">Return to Records</a>
        </div>
      </div>
    `;

    this.renderShell(metadata, '/records', content);
  }

  /**
   * Render the Security & Encrypted SQLite3 Workflow page.
   */
  public renderSecurity(
    metadata: AppMetadata,
    cryptoSupported: boolean,
    handlers: CryptoDemoHandlers
  ): void {
    const content = `
      <div class="page-header">
        <div>
          <h1>Security &amp; Encrypted SQLite3 Boundary</h1>
          <p class="page-subtitle">Strict separation between GitHub Actions Secrets and public GitHub Pages assets.</p>
        </div>
        <a class="btn btn-outline-secondary btn-sm" href="#/">Back to Home</a>
      </div>

      <div class="grid-2 section-block">
        <article class="card">
          <div class="card-header">
            <span class="badge badge-warning">CI/CD Runner Only</span>
            <span>.github/workflows/deploy.yml</span>
          </div>
          <div class="card-body">
            <h2 class="card-title">GitHub Actions Encryption</h2>
            <p class="card-text">
              During deployment, <code>.github/workflows/deploy.yml</code> encrypts any
              <code>.sqlite</code> artifact using <code>\${{ secrets.SQLITE_ENCRYPTION_KEY }}</code>.
              The key never enters source files or the public <code>dist/</code> folder.
            </p>
          </div>
        </article>

        <article class="card">
          <div class="card-header">
            <span class="badge badge-success">Web Crypto API</span>
            <span>${cryptoSupported ? 'Supported' : 'Unavailable'}</span>
          </div>
          <div class="card-body">
            <h2 class="card-title">Client-Side AES-GCM Sandbox</h2>
            <p class="card-text">
              <code>EncryptionService.ts</code> supports runtime PBKDF2-SHA256 + AES-GCM operations
              in the browser using only user-supplied passphrases.
            </p>
          </div>
        </article>
      </div>

      <section class="section-block">
        <article class="card">
          <div class="card-header">
            <span>Local Web Crypto AES-GCM Verification</span>
            <span>Zero Stored Keys</span>
          </div>
          <div class="card-body">
            <p class="card-text" style="margin-bottom: 1rem;">
              Test client-side encryption locally without storing any key in code.
            </p>
            <form id="crypto-demo-form">
              <div class="form-group">
                <label class="form-label" for="crypto-plaintext">Plaintext payload</label>
                <input
                  id="crypto-plaintext"
                  class="form-control"
                  type="text"
                  value="Laravel-GIT 2027 Sample Payload"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="crypto-passphrase">Temporary passphrase</label>
                <input
                  id="crypto-passphrase"
                  class="form-control"
                  type="password"
                  placeholder="Enter a temporary passphrase..."
                  required
                />
              </div>
              <div class="form-group">
                <button class="btn btn-primary" type="submit">Encrypt &amp; Verify Roundtrip</button>
              </div>
            </form>
            <div class="code-panel" style="margin-top: 1rem;">
              <div class="code-panel-header">
                <span>Verification Output</span>
                <span>AES-GCM</span>
              </div>
              <pre id="crypto-output">Waiting for test input...</pre>
            </div>
          </div>
        </article>
      </section>
    `;

    this.renderShell(metadata, '/security', content);

    const form = this.root.querySelector<HTMLFormElement>('#crypto-demo-form');
    const plaintextEl =
      this.root.querySelector<HTMLInputElement>('#crypto-plaintext');
    const passphraseEl =
      this.root.querySelector<HTMLInputElement>('#crypto-passphrase');
    const outputEl = this.root.querySelector<HTMLElement>('#crypto-output');

    if (form && plaintextEl && passphraseEl && outputEl) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        outputEl.textContent = 'Running AES-GCM roundtrip...';
        try {
          const result = await handlers.onEncryptTest(
            plaintextEl.value,
            passphraseEl.value
          );
          outputEl.textContent = result;
        } catch (err) {
          outputEl.textContent =
            err instanceof Error ? err.message : 'Encryption check failed.';
        }
      });
    }
  }

  /**
   * Render a 404 Not Found page.
   */
  public renderNotFound(metadata: AppMetadata, path: string): void {
    const content = `
      <div class="alert alert-danger">
        <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">404 &mdash; Route Not Found</h1>
        <p>No route registered for <code>#${this.escapeHtml(path)}</code>.</p>
        <a class="btn btn-primary btn-sm" href="#/">Back to Laravel-GIT ${this.escapeHtml(metadata.version)}</a>
      </div>
    `;

    this.renderShell(metadata, '', content);
  }

  private renderRecordCard(record: RecordItem): string {
    const statusClass =
      record.status === 'encrypted' ? 'badge-warning' : 'badge-success';

    return `
      <article class="card">
        <div class="card-header">
          <span class="badge ${statusClass}">${this.escapeHtml(record.status)}</span>
          <span>${this.escapeHtml(record.category)}</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">
            <a href="#/records/${record.id}">${this.escapeHtml(record.title)}</a>
          </h3>
          <p class="card-text">${this.escapeHtml(record.summary)}</p>
        </div>
        <div class="card-footer">
          <div class="tag-list">
            ${record.tags.map((tag) => `<span class="tag">#${this.escapeHtml(tag)}</span>`).join('')}
          </div>
          <a class="btn btn-outline-secondary btn-sm" href="#/records/${record.id}">Details</a>
        </div>
      </article>
    `;
  }

  private renderShell(
    metadata: AppMetadata,
    activeRoute: string,
    bodyHtml: string
  ): void {
    document.documentElement.setAttribute(
      'data-mobile-nav',
      metadata.mobileNavMode
    );

    if (!this.shellMounted || !this.root.querySelector('#page-content')) {
      this.root.innerHTML = `
        <header class="site-navbar">
          <nav class="container navbar-inner" aria-label="Primary navigation">
            <a class="navbar-brand" href="#/">
              <span class="brand-logo-wrap">
                <img
                  class="brand-logo"
                  src="${laravelLogoUrl}"
                  alt=""
                  width="1118"
                  height="790"
                />
              </span>
              <span id="brand-name">${this.escapeHtml(metadata.appName)}</span>
              <span class="brand-version" id="brand-version">${this.escapeHtml(metadata.version)}</span>
            </a>

            <div class="navbar-controls">
              <button
                id="theme-toggle"
                class="theme-toggle"
                type="button"
                aria-label="Switch to dark mode"
                title="Switch to dark mode"
                aria-pressed="false"
              ></button>
              <button
                id="nav-toggler"
                class="navbar-toggler"
                type="button"
                aria-controls="primary-nav-collapse"
                aria-expanded="false"
                aria-label="Toggle navigation"
              >
                <span class="burger-icon" aria-hidden="true">
                  <span class="burger-line"></span>
                  <span class="burger-line"></span>
                  <span class="burger-line"></span>
                </span>
              </button>
            </div>

            <div id="primary-nav-collapse" class="navbar-collapse">
              <div class="navbar-collapse-inner">
                <ul class="navbar-nav">
                  ${NAV_ITEMS.map(
                    (item) => `
                    <li class="nav-item">
                      <a
                        class="nav-link"
                        data-route="${this.escapeHtml(item.path)}"
                        href="#${item.path}"
                      >${this.escapeHtml(item.label)}</a>
                    </li>
                  `
                  ).join('')}
                </ul>
              </div>
            </div>
          </nav>
        </header>

        <main class="site-main">
          <div class="container" id="page-content"></div>
        </main>

        <footer class="site-footer">
          <div class="container footer-inner">
            <span id="footer-brand">${this.escapeHtml(metadata.appName)} ${this.escapeHtml(metadata.version)} &middot; Static Serverless MVC</span>
            <span id="footer-meta">Data Mode: ${this.escapeHtml(metadata.dataMode)} &middot; Zero Hardcoded Secrets</span>
          </div>
        </footer>

        <nav class="bottom-nav-bar" aria-label="Bottom navigation">
          <ul class="bottom-nav-list">
            ${NAV_ITEMS.map(
              (item) => `
              <li>
                <a
                  class="bottom-nav-link"
                  data-route="${this.escapeHtml(item.path)}"
                  href="#${item.path}"
                >
                  ${item.iconSvg}
                  <span class="bottom-nav-label">${this.escapeHtml(item.shortLabel)}</span>
                </a>
              </li>
            `
            ).join('')}
          </ul>
        </nav>
      `;

      this.shellMounted = true;
      this.bindShellEvents();
      this.syncThemeToggleButton();
    }

    const pageContent = this.root.querySelector<HTMLElement>('#page-content');
    if (pageContent) {
      pageContent.innerHTML = bodyHtml;
    }

    const brandName = this.root.querySelector<HTMLElement>('#brand-name');
    const brandVersion = this.root.querySelector<HTMLElement>('#brand-version');
    const footerBrand = this.root.querySelector<HTMLElement>('#footer-brand');
    const footerMeta = this.root.querySelector<HTMLElement>('#footer-meta');
    if (brandName) brandName.textContent = metadata.appName;
    if (brandVersion) brandVersion.textContent = metadata.version;
    if (footerBrand) {
      footerBrand.textContent = `${metadata.appName} ${metadata.version} · Static Serverless MVC`;
    }
    if (footerMeta) {
      footerMeta.textContent = `Data Mode: ${metadata.dataMode} · Zero Hardcoded Secrets`;
    }

    const links = this.root.querySelectorAll<HTMLAnchorElement>(
      '.nav-link, .bottom-nav-link'
    );
    links.forEach((link) => {
      const route = link.dataset.route ?? '';
      if (route === activeRoute) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });

    this.setMobileNavOpen(false);
  }

  private bindShellEvents(): void {
    const themeButton = this.root.querySelector<HTMLButtonElement>('#theme-toggle');
    if (themeButton) {
      themeButton.addEventListener('click', () => {
        const nextTheme: ThemeMode =
          this.getCurrentTheme() === 'dark' ? 'light' : 'dark';
        this.applyTheme(nextTheme, true);
      });
    }

    const toggler = this.root.querySelector<HTMLButtonElement>('#nav-toggler');
    if (toggler) {
      toggler.addEventListener('click', () => {
        this.setMobileNavOpen(!this.isMobileNavOpen);
      });
    }

    const navLinks = this.root.querySelectorAll<HTMLAnchorElement>('.nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        this.setMobileNavOpen(false);
      });
    });

    if (!this.globalListenersAttached) {
      this.globalListenersAttached = true;

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && this.isMobileNavOpen) {
          this.setMobileNavOpen(false);
          this.root.querySelector<HTMLButtonElement>('#nav-toggler')?.focus();
        }
      });

      document.addEventListener('click', (event) => {
        if (!this.isMobileNavOpen) {
          return;
        }
        const navbar = this.root.querySelector('.site-navbar');
        if (navbar && event.target instanceof Node && !navbar.contains(event.target)) {
          this.setMobileNavOpen(false);
        }
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth >= 768 && this.isMobileNavOpen) {
          this.setMobileNavOpen(false);
        }
      });
    }
  }

  private setMobileNavOpen(open: boolean): void {
    this.isMobileNavOpen = open;
    const collapse = this.root.querySelector<HTMLElement>('#primary-nav-collapse');
    const toggler = this.root.querySelector<HTMLButtonElement>('#nav-toggler');
    if (collapse) {
      collapse.classList.toggle('is-open', open);
    }
    if (toggler) {
      toggler.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  private readSavedTheme(): ThemeMode {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
        ? 'dark'
        : 'light';
    } catch {
      return 'light';
    }
  }

  private getCurrentTheme(): ThemeMode {
    return document.documentElement.getAttribute('data-theme') === 'dark'
      ? 'dark'
      : 'light';
  }

  private applyTheme(theme: ThemeMode, persist: boolean): void {
    document.documentElement.setAttribute('data-theme', theme);
    const themeMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]'
    );
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#212529' : '#f8f9fa');
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Ignore storage write failures in restricted browsing contexts.
      }
    }
    this.syncThemeToggleButton();
  }

  private syncThemeToggleButton(): void {
    const themeButton = this.root.querySelector<HTMLButtonElement>('#theme-toggle');
    if (!themeButton) {
      return;
    }

    const isDark = this.getCurrentTheme() === 'dark';
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    themeButton.innerHTML = isDark ? SUN_ICON_SVG : MOON_ICON_SVG;
    themeButton.setAttribute('aria-label', label);
    themeButton.setAttribute('title', label);
    themeButton.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  }

  /**
   * Escape HTML special characters to prevent XSS injection.
   */
  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
