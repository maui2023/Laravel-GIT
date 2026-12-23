import { Router } from '../core/Router';
import { AuthService } from '../services/AuthService';
import { SqliteService } from '../services/SqliteService';
import { AuthView } from '../views/AuthView';

/**
 * Controller for /#/admin (admin login) and /#/login (user login / registration).
 */
export class AuthController {
  private readonly router: Router;
  private readonly authService: AuthService;
  private readonly sqliteService: SqliteService;
  private readonly view: AuthView;

  constructor(
    router: Router,
    authService: AuthService,
    sqliteService: SqliteService,
    view: AuthView
  ) {
    this.router = router;
    this.authService = authService;
    this.sqliteService = sqliteService;
    this.view = view;
  }

  public async adminLogin(): Promise<void> {
    const [metadata, user] = await Promise.all([
      this.sqliteService.getMetadata(),
      this.authService.ensureSessionLoaded(),
    ]);

    if (user?.role === 'admin') {
      this.router.navigate('/admin/dashboard');
      return;
    }

    const initialError = user
      ? 'You are signed in as a standard user. Sign in with an administrator account to continue.'
      : '';

    this.view.renderAdminLogin(
      metadata,
      {
        onLogin: async (username: string, password: string) => {
          await this.authService.login(username, password, 'admin');
          this.router.navigate('/admin/dashboard');
        },
      },
      initialError
    );
  }

  public async userLogin(): Promise<void> {
    const [metadata, user] = await Promise.all([
      this.sqliteService.getMetadata(),
      this.authService.ensureSessionLoaded(),
    ]);

    if (user) {
      this.router.navigate(
        user.role === 'admin' ? '/admin/dashboard' : '/dashboard'
      );
      return;
    }

    this.view.renderUserLogin(metadata, 'login', {
      onLogin: async (username: string, password: string) => {
        const loggedIn = await this.authService.login(
          username,
          password,
          'user'
        );
        this.router.navigate(
          loggedIn.role === 'admin' ? '/admin/dashboard' : '/dashboard'
        );
      },
      onRegister: async (input) => {
        await this.authService.register(input);
        this.router.navigate('/dashboard');
      },
    });
  }
}
