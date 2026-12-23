import type { AppMetadata } from '../models/RecordModel';
import { HomeView } from './HomeView';
import { escapeHtml } from './ViewHelpers';

export interface LoginFormHandlers {
  onLogin: (username: string, password: string) => Promise<void>;
  onRegister?: (input: {
    username: string;
    email: string;
    displayName: string;
    password: string;
  }) => Promise<void>;
}

/**
 * Renders the dedicated Admin login page (/#/admin) and User login/register page (/#/login).
 */
export class AuthView {
  private readonly shell: HomeView;
  private readonly root: HTMLElement;

  constructor(shell: HomeView, root: HTMLElement) {
    this.shell = shell;
    this.root = root;
  }

  public renderAdminLogin(
    metadata: AppMetadata,
    handlers: LoginFormHandlers,
    initialError: string = ''
  ): void {
    const content = `
      <div class="auth-wrapper">
        <div class="auth-card">
          <div class="auth-header">
            <span class="badge badge-warning">Admin Portal</span>
            <h1 class="auth-title">Administrator Sign In</h1>
            <p class="page-subtitle">
              Manage users, roles, and your profile backed by Cloudflare D1.
            </p>
          </div>

          <div class="alert alert-info auth-hint">
            <div class="auth-hint-row">
              <div>
                <strong>Default Starter Credentials:</strong>
                <code>admin</code> / <code>admin</code>
              </div>
              <button
                type="button"
                id="fill-admin-btn"
                class="btn btn-outline-secondary btn-sm"
              >
                Fill
              </button>
            </div>
            <div class="auth-hint-note">
              Change this password immediately in Profile settings before production use.
            </div>
          </div>

          <div
            id="auth-error"
            class="alert alert-danger"
            role="alert"
            style="${initialError ? '' : 'display: none;'}"
          >${escapeHtml(initialError)}</div>

          <form id="admin-login-form" class="auth-form">
            <div class="form-group">
              <label class="form-label" for="admin-username">Username or Email</label>
              <input
                id="admin-username"
                class="form-control form-control-full"
                type="text"
                name="username"
                autocomplete="username"
                placeholder="admin"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="admin-password">Password</label>
              <input
                id="admin-password"
                class="form-control form-control-full"
                type="password"
                name="password"
                autocomplete="current-password"
                placeholder="Enter password"
                required
              />
            </div>
            <button id="admin-login-submit" class="btn btn-primary btn-block" type="submit">
              Sign In to Admin Dashboard
            </button>
          </form>

          <div class="auth-footer-links">
            <span>Looking for the member portal?</span>
            <a href="#/login">User Login &rarr;</a>
          </div>
        </div>
      </div>
    `;

    this.shell.renderCustomPage(metadata, '/admin', content);

    const fillBtn = this.root.querySelector<HTMLButtonElement>('#fill-admin-btn');
    const usernameEl = this.root.querySelector<HTMLInputElement>('#admin-username');
    const passwordEl = this.root.querySelector<HTMLInputElement>('#admin-password');
    const form = this.root.querySelector<HTMLFormElement>('#admin-login-form');
    const submitBtn = this.root.querySelector<HTMLButtonElement>('#admin-login-submit');
    const errorEl = this.root.querySelector<HTMLElement>('#auth-error');

    if (fillBtn && usernameEl && passwordEl) {
      fillBtn.addEventListener('click', () => {
        usernameEl.value = 'admin';
        passwordEl.value = 'admin';
        passwordEl.focus();
      });
    }

    if (form && usernameEl && passwordEl && submitBtn && errorEl) {
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errorEl.style.display = 'none';
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';
        try {
          await handlers.onLogin(usernameEl.value.trim(), passwordEl.value);
        } catch (err) {
          errorEl.textContent =
            err instanceof Error ? err.message : 'Unable to sign in.';
          errorEl.style.display = 'block';
          submitBtn.disabled = false;
          submitBtn.textContent = 'Sign In to Admin Dashboard';
        }
      });
    }
  }

  public renderUserLogin(
    metadata: AppMetadata,
    mode: 'login' | 'register',
    handlers: LoginFormHandlers,
    initialError: string = ''
  ): void {
    const isRegister = mode === 'register';

    const content = `
      <div class="auth-wrapper">
        <div class="auth-card">
          <div class="auth-header">
            <span class="badge badge-primary">User Portal</span>
            <h1 class="auth-title">${isRegister ? 'Create Member Account' : 'Member Sign In'}</h1>
            <p class="page-subtitle">
              ${
                isRegister
                  ? 'Register a new account stored securely in Cloudflare D1.'
                  : 'Access your personal dashboard and edit your profile.'
              }
            </p>
          </div>

          <div class="segmented-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              id="tab-signin"
              class="segmented-tab ${!isRegister ? 'active' : ''}"
              role="tab"
              aria-selected="${!isRegister ? 'true' : 'false'}"
            >
              Sign In
            </button>
            <button
              type="button"
              id="tab-register"
              class="segmented-tab ${isRegister ? 'active' : ''}"
              role="tab"
              aria-selected="${isRegister ? 'true' : 'false'}"
            >
              Create Account
            </button>
          </div>

          ${
            !isRegister
              ? `
            <div class="alert alert-info auth-hint">
              <div class="auth-hint-row">
                <div>
                  <strong>Demo Member Account:</strong>
                  <code>demo</code> / <code>demo</code>
                </div>
                <button
                  type="button"
                  id="fill-demo-btn"
                  class="btn btn-outline-secondary btn-sm"
                >
                  Fill
                </button>
              </div>
              <div class="auth-hint-note">
                You can also sign in with an admin account or create a new user account.
              </div>
            </div>
          `
              : ''
          }

          <div
            id="auth-error"
            class="alert alert-danger"
            role="alert"
            style="${initialError ? '' : 'display: none;'}"
          >${escapeHtml(initialError)}</div>

          ${
            isRegister
              ? `
            <form id="user-register-form" class="auth-form">
              <div class="form-group">
                <label class="form-label" for="reg-username">Username</label>
                <input
                  id="reg-username"
                  class="form-control form-control-full"
                  type="text"
                  autocomplete="username"
                  placeholder="e.g. jane_doe"
                  minlength="3"
                  maxlength="32"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-display-name">Display Name</label>
                <input
                  id="reg-display-name"
                  class="form-control form-control-full"
                  type="text"
                  autocomplete="name"
                  placeholder="Jane Doe"
                  maxlength="80"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-email">Email Address</label>
                <input
                  id="reg-email"
                  class="form-control form-control-full"
                  type="email"
                  autocomplete="email"
                  placeholder="jane@example.com"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-password">Password</label>
                <input
                  id="reg-password"
                  class="form-control form-control-full"
                  type="password"
                  autocomplete="new-password"
                  placeholder="At least 4 characters"
                  minlength="4"
                  required
                />
              </div>
              <button id="user-register-submit" class="btn btn-primary btn-block" type="submit">
                Create Account &amp; Sign In
              </button>
            </form>
          `
              : `
            <form id="user-login-form" class="auth-form">
              <div class="form-group">
                <label class="form-label" for="user-username">Username or Email</label>
                <input
                  id="user-username"
                  class="form-control form-control-full"
                  type="text"
                  autocomplete="username"
                  placeholder="demo"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="user-password">Password</label>
                <input
                  id="user-password"
                  class="form-control form-control-full"
                  type="password"
                  autocomplete="current-password"
                  placeholder="Enter password"
                  required
                />
              </div>
              <button id="user-login-submit" class="btn btn-primary btn-block" type="submit">
                Sign In to Dashboard
              </button>
            </form>
          `
          }

          <div class="auth-footer-links">
            <span>Administrator?</span>
            <a href="#/admin">Admin Portal &rarr;</a>
          </div>
        </div>
      </div>
    `;

    this.shell.renderCustomPage(metadata, '/login', content);

    const signInTab = this.root.querySelector<HTMLButtonElement>('#tab-signin');
    const registerTab =
      this.root.querySelector<HTMLButtonElement>('#tab-register');
    signInTab?.addEventListener('click', () => {
      if (isRegister) {
        this.renderUserLogin(metadata, 'login', handlers);
      }
    });
    registerTab?.addEventListener('click', () => {
      if (!isRegister) {
        this.renderUserLogin(metadata, 'register', handlers);
      }
    });

    const errorEl = this.root.querySelector<HTMLElement>('#auth-error');

    if (!isRegister) {
      const fillBtn = this.root.querySelector<HTMLButtonElement>('#fill-demo-btn');
      const usernameEl = this.root.querySelector<HTMLInputElement>('#user-username');
      const passwordEl = this.root.querySelector<HTMLInputElement>('#user-password');
      const form = this.root.querySelector<HTMLFormElement>('#user-login-form');
      const submitBtn = this.root.querySelector<HTMLButtonElement>('#user-login-submit');

      fillBtn?.addEventListener('click', () => {
        if (usernameEl && passwordEl) {
          usernameEl.value = 'demo';
          passwordEl.value = 'demo';
          passwordEl.focus();
        }
      });

      if (form && usernameEl && passwordEl && submitBtn && errorEl) {
        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          errorEl.style.display = 'none';
          submitBtn.disabled = true;
          submitBtn.textContent = 'Signing in...';
          try {
            await handlers.onLogin(usernameEl.value.trim(), passwordEl.value);
          } catch (err) {
            errorEl.textContent =
              err instanceof Error ? err.message : 'Unable to sign in.';
            errorEl.style.display = 'block';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign In to Dashboard';
          }
        });
      }
    } else {
      const form = this.root.querySelector<HTMLFormElement>('#user-register-form');
      const usernameEl = this.root.querySelector<HTMLInputElement>('#reg-username');
      const displayNameEl =
        this.root.querySelector<HTMLInputElement>('#reg-display-name');
      const emailEl = this.root.querySelector<HTMLInputElement>('#reg-email');
      const passwordEl = this.root.querySelector<HTMLInputElement>('#reg-password');
      const submitBtn =
        this.root.querySelector<HTMLButtonElement>('#user-register-submit');

      if (
        form &&
        usernameEl &&
        displayNameEl &&
        emailEl &&
        passwordEl &&
        submitBtn &&
        errorEl &&
        handlers.onRegister
      ) {
        form.addEventListener('submit', async (event) => {
          event.preventDefault();
          errorEl.style.display = 'none';
          submitBtn.disabled = true;
          submitBtn.textContent = 'Creating account...';
          try {
            await handlers.onRegister!({
              username: usernameEl.value.trim(),
              displayName: displayNameEl.value.trim(),
              email: emailEl.value.trim(),
              password: passwordEl.value,
            });
          } catch (err) {
            errorEl.textContent =
              err instanceof Error ? err.message : 'Unable to create account.';
            errorEl.style.display = 'block';
            submitBtn.disabled = false;
            submitBtn.textContent = 'Create Account & Sign In';
          }
        });
      }
    }
  }
}
