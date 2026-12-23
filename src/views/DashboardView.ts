import type { AppMetadata, RecordItem } from '../models/RecordModel';
import type {
  CreateUserInput,
  UpdateProfileInput,
  UpdateUserInput,
  UserProfile,
  UserRole,
} from '../models/UserModel';
import { HomeView } from './HomeView';
import { escapeHtml, formatTimestamp, renderAvatarHtml } from './ViewHelpers';

export type AdminTab = 'overview' | 'users' | 'profile';
export type UserTab = 'overview' | 'profile';

export interface AdminDashboardHandlers {
  onSearchUsers: (query: string, role: string) => Promise<UserProfile[]>;
  onCreateUser: (input: CreateUserInput) => Promise<UserProfile>;
  onUpdateUser: (id: number, input: UpdateUserInput) => Promise<UserProfile>;
  onDeleteUser: (id: number) => Promise<void>;
  onUpdateProfile: (input: UpdateProfileInput) => Promise<UserProfile>;
  onLogout: () => Promise<void>;
}

export interface UserDashboardHandlers {
  onUpdateProfile: (input: UpdateProfileInput) => Promise<UserProfile>;
  onLogout: () => Promise<void>;
}

/**
 * Renders both Admin Dashboard (with User Management CRUD + Edit Profile)
 * and User Dashboard (with account overview + Edit Profile).
 */
export class DashboardView {
  private readonly shell: HomeView;
  private readonly root: HTMLElement;

  constructor(shell: HomeView, root: HTMLElement) {
    this.shell = shell;
    this.root = root;
  }

  public renderAdminDashboard(
    metadata: AppMetadata,
    currentUser: UserProfile,
    users: UserProfile[],
    records: RecordItem[],
    activeTab: AdminTab,
    handlers: AdminDashboardHandlers,
    initialFilter: { query?: string; role?: string } = {}
  ): void {
    let userList = [...users];
    let totalUserCount = users.length;
    let searchQuery = initialFilter.query ?? '';
    let roleFilter = initialFilter.role ?? '';
    let statusBanner: { type: 'success' | 'danger'; message: string } | null =
      null;
    let editingUser: UserProfile | null = null;
    let isCreateModalOpen = false;
    let deletingUser: UserProfile | null = null;

    const activeRoute =
      activeTab === 'users'
        ? '/admin/users'
        : activeTab === 'profile'
          ? '/admin/profile'
          : '/admin/dashboard';

    const render = (): void => {
      const totalUsers = searchQuery || roleFilter ? totalUserCount : userList.length;
      const activeUsers = userList.filter((u) => u.isActive).length;
      const adminCount = userList.filter((u) => u.role === 'admin').length;

      const bannerHtml = statusBanner
        ? `<div class="alert alert-${statusBanner.type === 'success' ? 'success' : 'danger'} section-block-sm" role="status">${escapeHtml(statusBanner.message)}</div>`
        : '';

      const tabsHtml = `
        <nav class="dashboard-tabs" aria-label="Admin sections">
          <a class="dashboard-tab ${activeTab === 'overview' ? 'active' : ''}" href="#/admin/dashboard">Overview</a>
          <a class="dashboard-tab ${activeTab === 'users' ? 'active' : ''}" href="#/admin/users">User Management (${totalUsers})</a>
          <a class="dashboard-tab ${activeTab === 'profile' ? 'active' : ''}" href="#/admin/profile">My Profile</a>
        </nav>
      `;

      let tabBody = '';

      if (activeTab === 'overview') {
        const previewUsers = userList.slice(0, 5);
        tabBody = `
          <section class="stats-grid" aria-label="Admin metrics">
            <div class="stat-card">
              <div class="stat-label">Total Users</div>
              <div class="stat-value">${totalUsers}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Active Accounts</div>
              <div class="stat-value">${activeUsers}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Administrators</div>
              <div class="stat-value">${adminCount}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">D1 Records</div>
              <div class="stat-value">${records.length}</div>
            </div>
          </section>

          <div class="grid-2 section-block">
            <article class="card">
              <div class="card-header">
                <span>Administrator Profile</span>
                <span class="badge badge-warning">Admin</span>
              </div>
              <div class="card-body">
                <div class="profile-summary-row">
                  ${renderAvatarHtml(currentUser, 'avatar-lg')}
                  <div>
                    <h2 class="card-title">${escapeHtml(currentUser.displayName)}</h2>
                    <p class="card-text"><code>@${escapeHtml(currentUser.username)}</code> &middot; ${escapeHtml(currentUser.email)}</p>
                    <p class="card-text" style="margin-top: 0.45rem;">
                      ${escapeHtml(currentUser.bio || 'No bio set yet.')}
                    </p>
                  </div>
                </div>
              </div>
              <div class="card-footer">
                <span class="text-muted">Updated ${escapeHtml(formatTimestamp(currentUser.updatedAt))}</span>
                <a class="btn btn-primary btn-sm" href="#/admin/profile">Edit Profile</a>
              </div>
            </article>

            <article class="card">
              <div class="card-header">
                <span>Quick Actions</span>
                <span class="badge badge-success">D1 Ready</span>
              </div>
              <div class="card-body">
                <p class="card-text" style="margin-bottom: 1rem;">
                  Connected to Cloudflare D1 SQLite database. Manage member accounts or explore stored framework records.
                </p>
                <div class="btn-group-row">
                  <a class="btn btn-primary btn-sm" href="#/admin/users">Manage Users</a>
                  <a class="btn btn-outline-secondary btn-sm" href="#/records">Browse D1 Records</a>
                  <a class="btn btn-outline-secondary btn-sm" href="#/dashboard">View User Dashboard</a>
                </div>
              </div>
            </article>
          </div>

          <section class="section-block">
            <div class="section-heading-row">
              <div>
                <h2>Recent Accounts</h2>
                <p class="page-subtitle">Latest users loaded from Cloudflare D1.</p>
              </div>
              <a class="btn btn-outline-secondary btn-sm" href="#/admin/users">Open User CRUD</a>
            </div>
            ${this.renderUsersTable(previewUsers, currentUser.id, true)}
          </section>
        `;
      } else if (activeTab === 'users') {
        tabBody = `
          <section class="section-block">
            <div class="toolbar toolbar-spread">
              <div class="toolbar-filters">
                <input
                  id="admin-user-search"
                  class="form-control"
                  type="search"
                  placeholder="Search username, name, or email..."
                  value="${escapeHtml(searchQuery)}"
                  aria-label="Search users"
                />
                <select id="admin-role-filter" class="form-control select-compact" aria-label="Filter by role">
                  <option value="" ${roleFilter === '' ? 'selected' : ''}>All Roles</option>
                  <option value="admin" ${roleFilter === 'admin' ? 'selected' : ''}>Admin</option>
                  <option value="user" ${roleFilter === 'user' ? 'selected' : ''}>User</option>
                </select>
                <button type="button" id="admin-filter-apply" class="btn btn-outline-secondary">Filter</button>
              </div>
              <button type="button" id="admin-add-user-btn" class="btn btn-primary">+ Add User</button>
            </div>

            ${this.renderUsersTable(userList, currentUser.id, false)}
          </section>
        `;
      } else {
        tabBody = this.renderProfileEditor(currentUser, true);
      }

      const modalHtml = isCreateModalOpen || editingUser
        ? this.renderUserFormModal(editingUser)
        : deletingUser
          ? this.renderDeleteConfirmModal(deletingUser)
          : '';

      const content = `
        <div class="page-header">
          <div class="dashboard-header-meta">
            ${renderAvatarHtml(currentUser)}
            <div>
              <h1>Admin Dashboard</h1>
              <p class="page-subtitle">
                Signed in as <strong>${escapeHtml(currentUser.displayName)}</strong>
                (<code>@${escapeHtml(currentUser.username)}</code>) &middot; Cloudflare D1
              </p>
            </div>
          </div>
          <div class="btn-group-row">
            <a class="btn btn-outline-secondary btn-sm" href="#/dashboard">User View</a>
            <button type="button" id="dashboard-logout-btn" class="btn btn-outline-danger btn-sm">Sign Out</button>
          </div>
        </div>

        ${tabsHtml}
        ${bannerHtml}
        ${tabBody}
        ${modalHtml}
      `;

      this.shell.renderCustomPage(metadata, activeRoute, content);

      this.root
        .querySelector<HTMLButtonElement>('#dashboard-logout-btn')
        ?.addEventListener('click', () => {
          void handlers.onLogout();
        });

      if (activeTab === 'users') {
        const searchEl =
          this.root.querySelector<HTMLInputElement>('#admin-user-search');
        const roleEl =
          this.root.querySelector<HTMLSelectElement>('#admin-role-filter');
        const applyBtn =
          this.root.querySelector<HTMLButtonElement>('#admin-filter-apply');

        const runFilter = async (): Promise<void> => {
          searchQuery = searchEl?.value.trim() ?? '';
          roleFilter = roleEl?.value ?? '';
          try {
            userList = await handlers.onSearchUsers(searchQuery, roleFilter);
            statusBanner = null;
          } catch (err) {
            statusBanner = {
              type: 'danger',
              message:
                err instanceof Error ? err.message : 'Failed to load users.',
            };
          }
          render();
        };

        applyBtn?.addEventListener('click', () => {
          void runFilter();
        });
        roleEl?.addEventListener('change', () => {
          void runFilter();
        });
        searchEl?.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            void runFilter();
          }
        });

        this.root
          .querySelector<HTMLButtonElement>('#admin-add-user-btn')
          ?.addEventListener('click', () => {
            editingUser = null;
            deletingUser = null;
            isCreateModalOpen = true;
            render();
          });

        this.root
          .querySelectorAll<HTMLButtonElement>('[data-edit-user-id]')
          .forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = Number.parseInt(btn.dataset.editUserId ?? '', 10);
              const found = userList.find((u) => u.id === id) ?? null;
              if (found) {
                isCreateModalOpen = false;
                deletingUser = null;
                editingUser = found;
                render();
              }
            });
          });

        this.root
          .querySelectorAll<HTMLButtonElement>('[data-toggle-user-id]')
          .forEach((btn) => {
            btn.addEventListener('click', async () => {
              const id = Number.parseInt(btn.dataset.toggleUserId ?? '', 10);
              const target = userList.find((u) => u.id === id);
              if (!target) return;
              try {
                const updated = await handlers.onUpdateUser(id, {
                  isActive: !target.isActive,
                });
                userList = userList.map((u) => (u.id === id ? updated : u));
                statusBanner = {
                  type: 'success',
                  message: `Account "${updated.username}" is now ${updated.isActive ? 'active' : 'disabled'}.`,
                };
              } catch (err) {
                statusBanner = {
                  type: 'danger',
                  message:
                    err instanceof Error
                      ? err.message
                      : 'Failed to update user status.',
                };
              }
              render();
            });
          });

        this.root
          .querySelectorAll<HTMLButtonElement>('[data-delete-user-id]')
          .forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = Number.parseInt(btn.dataset.deleteUserId ?? '', 10);
              const found = userList.find((u) => u.id === id) ?? null;
              if (found) {
                isCreateModalOpen = false;
                editingUser = null;
                deletingUser = found;
                render();
              }
            });
          });
      }

      if (activeTab === 'profile') {
        this.bindProfileEditorEvents(async (input) => {
          try {
            const updated = await handlers.onUpdateProfile(input);
            currentUser = updated;
            userList = userList.map((u) => (u.id === updated.id ? updated : u));
            statusBanner = {
              type: 'success',
              message: 'Your administrator profile has been saved to Cloudflare D1.',
            };
          } catch (err) {
            statusBanner = {
              type: 'danger',
              message:
                err instanceof Error ? err.message : 'Failed to update profile.',
            };
          }
          render();
        });
      }

      if (isCreateModalOpen || editingUser) {
        const closeModal = (): void => {
          isCreateModalOpen = false;
          editingUser = null;
          render();
        };

        this.root
          .querySelectorAll('[data-modal-close]')
          .forEach((el) => el.addEventListener('click', closeModal));

        const form = this.root.querySelector<HTMLFormElement>('#user-crud-form');
        const errorEl =
          this.root.querySelector<HTMLElement>('#user-modal-error');
        const submitBtn =
          this.root.querySelector<HTMLButtonElement>('#user-modal-submit');

        form?.addEventListener('submit', async (event) => {
          event.preventDefault();
          if (errorEl) errorEl.style.display = 'none';
          if (submitBtn) submitBtn.disabled = true;

          const username =
            this.root
              .querySelector<HTMLInputElement>('#modal-username')
              ?.value.trim() ?? '';
          const displayName =
            this.root
              .querySelector<HTMLInputElement>('#modal-display-name')
              ?.value.trim() ?? '';
          const email =
            this.root
              .querySelector<HTMLInputElement>('#modal-email')
              ?.value.trim() ?? '';
          const role = (this.root.querySelector<HTMLSelectElement>('#modal-role')
            ?.value ?? 'user') as UserRole;
          const password =
            this.root.querySelector<HTMLInputElement>('#modal-password')
              ?.value ?? '';
          const bio =
            this.root
              .querySelector<HTMLTextAreaElement>('#modal-bio')
              ?.value.trim() ?? '';
          const avatarUrl =
            this.root
              .querySelector<HTMLInputElement>('#modal-avatar-url')
              ?.value.trim() ?? '';
          const isActive =
            this.root.querySelector<HTMLInputElement>('#modal-is-active')
              ?.checked ?? true;

          try {
            if (editingUser) {
              const updated = await handlers.onUpdateUser(editingUser.id, {
                username,
                displayName,
                email,
                role,
                bio,
                avatarUrl,
                isActive,
                ...(password ? { password } : {}),
              });
              userList = userList.map((u) =>
                u.id === updated.id ? updated : u
              );
              if (updated.id === currentUser.id) {
                currentUser = updated;
              }
              statusBanner = {
                type: 'success',
                message: `Updated user "${updated.username}".`,
              };
            } else {
              const created = await handlers.onCreateUser({
                username,
                displayName,
                email,
                password,
                role,
                bio,
                avatarUrl,
                isActive,
              });
              userList = [...userList, created];
              totalUserCount += 1;
              statusBanner = {
                type: 'success',
                message: `Created user "${created.username}".`,
              };
            }
            isCreateModalOpen = false;
            editingUser = null;
            render();
          } catch (err) {
            if (errorEl) {
              errorEl.textContent =
                err instanceof Error ? err.message : 'Unable to save user.';
              errorEl.style.display = 'block';
            }
            if (submitBtn) submitBtn.disabled = false;
          }
        });
      }

      if (deletingUser) {
        const target = deletingUser;
        const closeModal = (): void => {
          deletingUser = null;
          render();
        };

        this.root
          .querySelectorAll('[data-modal-close]')
          .forEach((el) => el.addEventListener('click', closeModal));

        this.root
          .querySelector<HTMLButtonElement>('#confirm-delete-user-btn')
          ?.addEventListener('click', async () => {
            try {
              await handlers.onDeleteUser(target.id);
              userList = userList.filter((u) => u.id !== target.id);
              totalUserCount = Math.max(0, totalUserCount - 1);
              statusBanner = {
                type: 'success',
                message: `Deleted user "${target.username}".`,
              };
            } catch (err) {
              statusBanner = {
                type: 'danger',
                message:
                  err instanceof Error
                    ? err.message
                    : 'Failed to delete user.',
              };
            }
            deletingUser = null;
            render();
          });
      }
    };

    render();
  }

  public renderUserDashboard(
    metadata: AppMetadata,
    currentUser: UserProfile,
    records: RecordItem[],
    activeTab: UserTab,
    handlers: UserDashboardHandlers
  ): void {
    let user = currentUser;
    let statusBanner: { type: 'success' | 'danger'; message: string } | null =
      null;

    const activeRoute = activeTab === 'profile' ? '/profile' : '/dashboard';

    const render = (): void => {
      const bannerHtml = statusBanner
        ? `<div class="alert alert-${statusBanner.type === 'success' ? 'success' : 'danger'} section-block-sm" role="status">${escapeHtml(statusBanner.message)}</div>`
        : '';

      const tabsHtml = `
        <nav class="dashboard-tabs" aria-label="User sections">
          <a class="dashboard-tab ${activeTab === 'overview' ? 'active' : ''}" href="#/dashboard">Overview</a>
          <a class="dashboard-tab ${activeTab === 'profile' ? 'active' : ''}" href="#/profile">Edit Profile</a>
          ${user.role === 'admin' ? `<a class="dashboard-tab" href="#/admin/dashboard">Admin Console</a>` : ''}
        </nav>
      `;

      const tabBody =
        activeTab === 'overview'
          ? `
            <section class="stats-grid" aria-label="Member summary">
              <div class="stat-card">
                <div class="stat-label">Account Role</div>
                <div class="stat-value" style="text-transform: capitalize;">${escapeHtml(user.role)}</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Status</div>
                <div class="stat-value">${user.isActive ? 'Active' : 'Disabled'}</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">D1 Records</div>
                <div class="stat-value">${records.length}</div>
              </div>
              <div class="stat-card">
                <div class="stat-label">Member Since</div>
                <div class="stat-value stat-value-sm">${escapeHtml(user.createdAt.slice(0, 10))}</div>
              </div>
            </section>

            <div class="grid-2 section-block">
              <article class="card">
                <div class="card-header">
                  <span>My Profile</span>
                  <span class="badge ${user.role === 'admin' ? 'badge-warning' : 'badge-primary'}">${escapeHtml(user.role)}</span>
                </div>
                <div class="card-body">
                  <div class="profile-summary-row">
                    ${renderAvatarHtml(user, 'avatar-lg')}
                    <div>
                      <h2 class="card-title">${escapeHtml(user.displayName)}</h2>
                      <p class="card-text"><code>@${escapeHtml(user.username)}</code> &middot; ${escapeHtml(user.email)}</p>
                      <p class="card-text" style="margin-top: 0.45rem;">
                        ${escapeHtml(user.bio || 'Add a short bio by editing your profile.')}
                      </p>
                    </div>
                  </div>
                </div>
                <div class="card-footer">
                  <span class="text-muted">Updated ${escapeHtml(formatTimestamp(user.updatedAt))}</span>
                  <a class="btn btn-primary btn-sm" href="#/profile">Edit Profile</a>
                </div>
              </article>

              <article class="card">
                <div class="card-header">
                  <span>Account Security</span>
                  <span class="badge badge-success">HttpOnly Session</span>
                </div>
                <div class="card-body">
                  <p class="card-text" style="margin-bottom: 1rem;">
                    Your password is stored using salted PBKDF2-SHA256 hashing in Cloudflare D1, and your active session uses a SHA-256 hashed HttpOnly cookie.
                  </p>
                  <div class="btn-group-row">
                    <a class="btn btn-outline-secondary btn-sm" href="#/profile">Update Password</a>
                    <a class="btn btn-outline-secondary btn-sm" href="#/records">Explore Records</a>
                  </div>
                </div>
              </article>
            </div>

            <section class="section-block">
              <div class="section-heading-row">
                <div>
                  <h2>Latest D1 Records</h2>
                  <p class="page-subtitle">Sample framework records loaded directly from Cloudflare D1.</p>
                </div>
                <a class="btn btn-outline-secondary btn-sm" href="#/records">View All</a>
              </div>
              <div class="grid-3">
                ${records
                  .slice(0, 3)
                  .map(
                    (r) => `
                  <article class="card">
                    <div class="card-header">
                      <span class="badge ${r.status === 'encrypted' ? 'badge-warning' : 'badge-success'}">${escapeHtml(r.status)}</span>
                      <span>${escapeHtml(r.category)}</span>
                    </div>
                    <div class="card-body">
                      <h3 class="card-title"><a href="#/records/${r.id}">${escapeHtml(r.title)}</a></h3>
                      <p class="card-text">${escapeHtml(r.summary)}</p>
                    </div>
                  </article>
                `
                  )
                  .join('')}
              </div>
            </section>
          `
          : this.renderProfileEditor(user, false);

      const content = `
        <div class="page-header">
          <div class="dashboard-header-meta">
            ${renderAvatarHtml(user)}
            <div>
              <h1>Welcome, ${escapeHtml(user.displayName)}</h1>
              <p class="page-subtitle">
                <code>@${escapeHtml(user.username)}</code> &middot; Personal Member Dashboard
              </p>
            </div>
          </div>
          <div class="btn-group-row">
            ${user.role === 'admin' ? `<a class="btn btn-outline-secondary btn-sm" href="#/admin/dashboard">Admin Console</a>` : ''}
            <button type="button" id="dashboard-logout-btn" class="btn btn-outline-danger btn-sm">Sign Out</button>
          </div>
        </div>

        ${tabsHtml}
        ${bannerHtml}
        ${tabBody}
      `;

      this.shell.renderCustomPage(metadata, activeRoute, content);

      this.root
        .querySelector<HTMLButtonElement>('#dashboard-logout-btn')
        ?.addEventListener('click', () => {
          void handlers.onLogout();
        });

      if (activeTab === 'profile') {
        this.bindProfileEditorEvents(async (input) => {
          try {
            user = await handlers.onUpdateProfile(input);
            statusBanner = {
              type: 'success',
              message: 'Profile updated successfully in Cloudflare D1.',
            };
          } catch (err) {
            statusBanner = {
              type: 'danger',
              message:
                err instanceof Error ? err.message : 'Failed to update profile.',
            };
          }
          render();
        });
      }
    };

    render();
  }

  private renderUsersTable(
    users: UserProfile[],
    currentUserId: number,
    compact: boolean
  ): string {
    if (users.length === 0) {
      return `<div class="alert alert-warning">No users matched the current filter.</div>`;
    }

    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Updated</th>
              ${compact ? '' : '<th class="text-right">Actions</th>'}
            </tr>
          </thead>
          <tbody>
            ${users
              .map(
                (u) => `
              <tr>
                <td>
                  <div class="table-user-cell">
                    ${renderAvatarHtml(u, 'avatar-sm')}
                    <div>
                      <div class="table-user-name">
                        ${escapeHtml(u.displayName)}
                        ${u.id === currentUserId ? '<span class="badge badge-primary" style="margin-left: 0.35rem;">You</span>' : ''}
                      </div>
                      <div class="table-user-sub"><code>@${escapeHtml(u.username)}</code></div>
                    </div>
                  </div>
                </td>
                <td>${escapeHtml(u.email)}</td>
                <td>
                  <span class="badge ${u.role === 'admin' ? 'badge-warning' : 'badge-primary'}">
                    ${escapeHtml(u.role)}
                  </span>
                </td>
                <td>
                  <span class="badge ${u.isActive ? 'badge-success' : 'badge-danger'}">
                    ${u.isActive ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td class="text-muted">${escapeHtml(formatTimestamp(u.updatedAt))}</td>
                ${
                  compact
                    ? ''
                    : `
                  <td class="text-right">
                    <div class="table-actions">
                      <button type="button" class="btn btn-outline-secondary btn-sm" data-edit-user-id="${u.id}">Edit</button>
                      ${
                        u.id !== currentUserId
                          ? `
                        <button type="button" class="btn btn-outline-secondary btn-sm" data-toggle-user-id="${u.id}">
                          ${u.isActive ? 'Disable' : 'Enable'}
                        </button>
                        <button type="button" class="btn btn-outline-danger btn-sm" data-delete-user-id="${u.id}">Delete</button>
                      `
                          : ''
                      }
                    </div>
                  </td>
                `
                }
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  private renderProfileEditor(user: UserProfile, isAdminView: boolean): string {
    return `
      <div class="grid-2 section-block">
        <article class="card">
          <div class="card-header">
            <span>Profile Details</span>
            <span class="badge ${isAdminView ? 'badge-warning' : 'badge-primary'}">${escapeHtml(user.role)}</span>
          </div>
          <div class="card-body">
            <div class="profile-summary-row" style="margin-bottom: 1.25rem;">
              ${renderAvatarHtml(user, 'avatar-lg')}
              <div>
                <h2 class="card-title">${escapeHtml(user.displayName)}</h2>
                <p class="card-text"><code>@${escapeHtml(user.username)}</code> &middot; ID #${user.id}</p>
                <p class="card-text text-muted">Joined ${escapeHtml(formatTimestamp(user.createdAt))}</p>
              </div>
            </div>

            <form id="profile-edit-form">
              <div class="form-group">
                <label class="form-label" for="profile-username">Username (read-only)</label>
                <input
                  id="profile-username"
                  class="form-control form-control-full"
                  type="text"
                  value="${escapeHtml(user.username)}"
                  disabled
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="profile-display-name">Display Name</label>
                <input
                  id="profile-display-name"
                  class="form-control form-control-full"
                  type="text"
                  value="${escapeHtml(user.displayName)}"
                  maxlength="80"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="profile-email">Email Address</label>
                <input
                  id="profile-email"
                  class="form-control form-control-full"
                  type="email"
                  value="${escapeHtml(user.email)}"
                  maxlength="160"
                  required
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="profile-avatar-url">Avatar Image URL (optional)</label>
                <input
                  id="profile-avatar-url"
                  class="form-control form-control-full"
                  type="url"
                  value="${escapeHtml(user.avatarUrl)}"
                  placeholder="https://example.com/avatar.png"
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="profile-bio">Bio</label>
                <textarea
                  id="profile-bio"
                  class="form-control form-control-full"
                  rows="3"
                  maxlength="500"
                  placeholder="Tell others a little about yourself..."
                >${escapeHtml(user.bio)}</textarea>
              </div>
              <hr class="form-divider" />
              <h3 class="card-title" style="font-size: 1rem;">Change Password (optional)</h3>
              <p class="card-text" style="margin-bottom: 0.85rem;">
                Leave blank to keep your current password.
              </p>
              <div class="form-group">
                <label class="form-label" for="profile-current-password">Current Password</label>
                <input
                  id="profile-current-password"
                  class="form-control form-control-full"
                  type="password"
                  autocomplete="current-password"
                  placeholder="Required only when changing password"
                />
              </div>
              <div class="form-group">
                <label class="form-label" for="profile-new-password">New Password</label>
                <input
                  id="profile-new-password"
                  class="form-control form-control-full"
                  type="password"
                  autocomplete="new-password"
                  placeholder="At least 4 characters"
                />
              </div>
              <div class="form-group">
                <button type="submit" id="profile-save-btn" class="btn btn-primary">
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </article>

        <article class="card">
          <div class="card-header">
            <span>Account Information</span>
            <span class="badge ${user.isActive ? 'badge-success' : 'badge-danger'}">${user.isActive ? 'Active' : 'Disabled'}</span>
          </div>
          <div class="card-body">
            <dl class="meta-grid" style="margin-top: 0; padding-top: 0; border-top: 0;">
              <div class="meta-item">
                <dt>User ID</dt>
                <dd>#${user.id}</dd>
              </div>
              <div class="meta-item">
                <dt>Role</dt>
                <dd style="text-transform: capitalize;">${escapeHtml(user.role)}</dd>
              </div>
              <div class="meta-item">
                <dt>Created</dt>
                <dd>${escapeHtml(formatTimestamp(user.createdAt))}</dd>
              </div>
              <div class="meta-item">
                <dt>Last Updated</dt>
                <dd>${escapeHtml(formatTimestamp(user.updatedAt))}</dd>
              </div>
            </dl>
            <div class="alert alert-info" style="margin-top: 1.25rem;">
              Profile changes are persisted directly to the Cloudflare D1 <code>users</code> table. Password changes re-hash with a fresh PBKDF2-SHA256 salt.
            </div>
          </div>
        </article>
      </div>
    `;
  }

  private bindProfileEditorEvents(
    onSave: (input: UpdateProfileInput) => Promise<void>
  ): void {
    const form = this.root.querySelector<HTMLFormElement>('#profile-edit-form');
    const saveBtn =
      this.root.querySelector<HTMLButtonElement>('#profile-save-btn');
    if (!form) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';
      }

      const displayName =
        this.root
          .querySelector<HTMLInputElement>('#profile-display-name')
          ?.value.trim() ?? '';
      const email =
        this.root
          .querySelector<HTMLInputElement>('#profile-email')
          ?.value.trim() ?? '';
      const avatarUrl =
        this.root
          .querySelector<HTMLInputElement>('#profile-avatar-url')
          ?.value.trim() ?? '';
      const bio =
        this.root
          .querySelector<HTMLTextAreaElement>('#profile-bio')
          ?.value.trim() ?? '';
      const currentPassword =
        this.root.querySelector<HTMLInputElement>('#profile-current-password')
          ?.value ?? '';
      const newPassword =
        this.root.querySelector<HTMLInputElement>('#profile-new-password')
          ?.value ?? '';

      await onSave({
        displayName,
        email,
        avatarUrl,
        bio,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      });
    });
  }

  private renderUserFormModal(user: UserProfile | null): string {
    const isEdit = user !== null;
    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="user-modal-title">
        <div class="modal-scrim" data-modal-close></div>
        <div class="modal-panel">
          <div class="modal-header">
            <h2 id="user-modal-title">${isEdit ? `Edit User: ${escapeHtml(user.username)}` : 'Create New User'}</h2>
            <button type="button" class="modal-close-btn" data-modal-close aria-label="Close modal">&times;</button>
          </div>
          <form id="user-crud-form" class="modal-body">
            <div id="user-modal-error" class="alert alert-danger" style="display: none; margin-bottom: 1rem;" role="alert"></div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="modal-username">Username</label>
                <input id="modal-username" class="form-control form-control-full" type="text" value="${escapeHtml(user?.username ?? '')}" minlength="3" maxlength="32" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="modal-display-name">Display Name</label>
                <input id="modal-display-name" class="form-control form-control-full" type="text" value="${escapeHtml(user?.displayName ?? '')}" maxlength="80" required />
              </div>
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="modal-email">Email</label>
                <input id="modal-email" class="form-control form-control-full" type="email" value="${escapeHtml(user?.email ?? '')}" maxlength="160" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="modal-role">Role</label>
                <select id="modal-role" class="form-control form-control-full">
                  <option value="user" ${user?.role === 'admin' ? '' : 'selected'}>User</option>
                  <option value="admin" ${user?.role === 'admin' ? 'selected' : ''}>Admin</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="modal-password">
                ${isEdit ? 'Reset Password (optional)' : 'Password'}
              </label>
              <input
                id="modal-password"
                class="form-control form-control-full"
                type="password"
                placeholder="${isEdit ? 'Leave blank to keep existing password' : 'At least 4 characters'}"
                ${isEdit ? '' : 'minlength="4" required'}
              />
            </div>
            <div class="form-group">
              <label class="form-label" for="modal-avatar-url">Avatar URL (optional)</label>
              <input id="modal-avatar-url" class="form-control form-control-full" type="url" value="${escapeHtml(user?.avatarUrl ?? '')}" placeholder="https://example.com/avatar.png" />
            </div>
            <div class="form-group">
              <label class="form-label" for="modal-bio">Bio</label>
              <textarea id="modal-bio" class="form-control form-control-full" rows="2" maxlength="500">${escapeHtml(user?.bio ?? '')}</textarea>
            </div>
            <label class="checkbox-row">
              <input id="modal-is-active" type="checkbox" ${user ? (user.isActive ? 'checked' : '') : 'checked'} />
              <span>Account is active (can sign in)</span>
            </label>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" data-modal-close>Cancel</button>
              <button type="submit" id="user-modal-submit" class="btn btn-primary">
                ${isEdit ? 'Save Changes' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  private renderDeleteConfirmModal(user: UserProfile): string {
    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
        <div class="modal-scrim" data-modal-close></div>
        <div class="modal-panel modal-panel-sm">
          <div class="modal-header">
            <h2 id="delete-modal-title">Delete User</h2>
            <button type="button" class="modal-close-btn" data-modal-close aria-label="Close modal">&times;</button>
          </div>
          <div class="modal-body">
            <p>
              Are you sure you want to permanently delete
              <strong>${escapeHtml(user.displayName)}</strong>
              (<code>@${escapeHtml(user.username)}</code>)?
            </p>
            <p class="card-text text-muted">
              This will also revoke all of their active sessions in Cloudflare D1.
            </p>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" data-modal-close>Cancel</button>
              <button type="button" id="confirm-delete-user-btn" class="btn btn-danger">Delete User</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
