import { Router } from '../core/Router';
import { AuthService } from '../services/AuthService';
import { SqliteService } from '../services/SqliteService';
import { UserService } from '../services/UserService';
import {
  DashboardView,
  type AdminTab,
  type UserTab,
} from '../views/DashboardView';
import { HomeView } from '../views/HomeView';

/**
 * Controller managing protected Admin Dashboard (User CRUD + Profile)
 * and User Dashboard (Overview + Edit Profile).
 */
export class DashboardController {
  private readonly router: Router;
  private readonly authService: AuthService;
  private readonly userService: UserService;
  private readonly sqliteService: SqliteService;
  private readonly view: DashboardView;
  private readonly shell: HomeView;

  constructor(
    router: Router,
    authService: AuthService,
    userService: UserService,
    sqliteService: SqliteService,
    view: DashboardView,
    shell: HomeView
  ) {
    this.router = router;
    this.authService = authService;
    this.userService = userService;
    this.sqliteService = sqliteService;
    this.view = view;
    this.shell = shell;
  }

  public async admin(tab: AdminTab): Promise<void> {
    const user = await this.authService.ensureSessionLoaded();
    if (!user || user.role !== 'admin') {
      this.router.navigate('/admin');
      return;
    }

    const metadata = await this.sqliteService.getMetadata();

    try {
      const [users, records] = await Promise.all([
        this.userService.listUsers(),
        this.sqliteService.getAllRecords(),
      ]);

      this.view.renderAdminDashboard(metadata, user, users, records, tab, {
        onSearchUsers: (query, role) => this.userService.listUsers(query, role),
        onCreateUser: (input) => this.userService.createUser(input),
        onUpdateUser: (id, input) => this.userService.updateUser(id, input),
        onDeleteUser: (id) => this.userService.deleteUser(id),
        onUpdateProfile: (input) => this.authService.updateProfile(input),
        onLogout: async () => {
          await this.authService.logout();
          this.router.navigate('/admin');
        },
      });
    } catch (err) {
      this.shell.renderError(
        metadata,
        err instanceof Error
          ? err.message
          : 'Failed to load admin dashboard data.'
      );
    }
  }

  public async user(tab: UserTab): Promise<void> {
    const currentUser = await this.authService.ensureSessionLoaded();
    if (!currentUser) {
      this.router.navigate('/login');
      return;
    }

    const metadata = await this.sqliteService.getMetadata();

    try {
      const records = await this.sqliteService.getAllRecords();
      this.view.renderUserDashboard(metadata, currentUser, records, tab, {
        onUpdateProfile: (input) => this.authService.updateProfile(input),
        onLogout: async () => {
          await this.authService.logout();
          this.router.navigate('/login');
        },
      });
    } catch (err) {
      this.shell.renderError(
        metadata,
        err instanceof Error
          ? err.message
          : 'Failed to load dashboard data.'
      );
    }
  }

  public async profile(): Promise<void> {
    const currentUser = await this.authService.ensureSessionLoaded();
    if (!currentUser) {
      this.router.navigate('/login');
      return;
    }
    if (currentUser.role === 'admin') {
      await this.admin('profile');
      return;
    }
    await this.user('profile');
  }
}
