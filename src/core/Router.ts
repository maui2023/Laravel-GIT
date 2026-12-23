export type RouteParams = Record<string, string>;

export interface RouteContext {
  path: string;
  params: RouteParams;
  query: URLSearchParams;
}

export type RouteHandler = (context: RouteContext) => void | Promise<void>;

interface CompiledRoute {
  pattern: string;
  regex: RegExp;
  paramNames: string[];
  handler: RouteHandler;
}

/**
 * Hash-based client-side router inspired by Laravel's routing API.
 * Designed for static hosting on GitHub Pages without server-side rewrites.
 */
export class Router {
  private readonly routes: CompiledRoute[] = [];
  private notFoundHandler: RouteHandler | null = null;
  private started = false;

  private readonly onHashChange = (): void => {
    void this.dispatch();
  };

  /**
   * Register a GET route pattern (supports `:param` segments, e.g. `/records/:id`).
   */
  public get(pattern: string, handler: RouteHandler): this {
    const normalized = this.normalizePath(pattern);
    const paramNames: string[] = [];

    const regexSource = normalized
      .split('/')
      .map((segment) => {
        if (segment.startsWith(':') && segment.length > 1) {
          paramNames.push(segment.slice(1));
          return '([^/]+)';
        }
        return this.escapeRegex(segment);
      })
      .join('/');

    this.routes.push({
      pattern: normalized,
      regex: new RegExp(`^${regexSource}$`),
      paramNames,
      handler,
    });

    return this;
  }

  /**
   * Register a fallback handler when no route matches.
   */
  public notFound(handler: RouteHandler): this {
    this.notFoundHandler = handler;
    return this;
  }

  /**
   * Navigate programmatically using hash URLs (e.g. `/features` -> `#/features`).
   */
  public navigate(path: string): void {
    const normalized = this.normalizePath(path);
    const targetHash = `#${normalized}`;
    if (window.location.hash === targetHash) {
      void this.dispatch();
      return;
    }
    window.location.hash = targetHash;
  }

  /**
   * Start listening for hash changes and dispatch the initial route.
   */
  public start(): void {
    if (this.started) {
      return;
    }
    this.started = true;
    window.addEventListener('hashchange', this.onHashChange);

    if (document.readyState === 'loading') {
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          void this.dispatch();
        },
        { once: true }
      );
    } else {
      void this.dispatch();
    }
  }

  /**
   * Detach router event listeners.
   */
  public destroy(): void {
    if (!this.started) {
      return;
    }
    window.removeEventListener('hashchange', this.onHashChange);
    this.started = false;
  }

  /**
   * Resolve the current hash into a normalized path and query parameters.
   */
  public getCurrentLocation(): { path: string; query: URLSearchParams } {
    const rawHash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;

    const [rawPath = '/', rawQuery = ''] = rawHash.split('?');
    return {
      path: this.normalizePath(rawPath),
      query: new URLSearchParams(rawQuery),
    };
  }

  private lastPath: string | null = null;

  private async dispatch(): Promise<void> {
    const { path, query } = this.getCurrentLocation();
    const pathChanged = this.lastPath !== null && this.lastPath !== path;
    this.lastPath = path;

    for (const route of this.routes) {
      const match = route.regex.exec(path);
      if (!match) {
        continue;
      }

      const params: RouteParams = {};
      route.paramNames.forEach((name, index) => {
        const value = match[index + 1];
        if (value !== undefined) {
          params[name] = decodeURIComponent(value);
        }
      });

      await route.handler({ path, params, query });
      if (pathChanged) {
        window.scrollTo(0, 0);
      }
      return;
    }

    if (this.notFoundHandler) {
      await this.notFoundHandler({ path, params: {}, query });
      if (pathChanged) {
        window.scrollTo(0, 0);
      }
    }
  }

  private normalizePath(path: string): string {
    const trimmed = path.trim();
    if (!trimmed || trimmed === '/') {
      return '/';
    }
    const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return withLeadingSlash.length > 1
      ? withLeadingSlash.replace(/\/+$/, '')
      : withLeadingSlash;
  }

  private escapeRegex(segment: string): string {
    return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
