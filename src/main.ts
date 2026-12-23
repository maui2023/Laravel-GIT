import './styles/main.css';
import { AuthController } from './controllers/AuthController';
import { DashboardController } from './controllers/DashboardController';
import { HomeController } from './controllers/HomeController';
import { EncryptionService } from './core/EncryptionService';
import { Router } from './core/Router';
import { registerWebRoutes } from './routes/web';
import { AuthService } from './services/AuthService';
import { SqliteService } from './services/SqliteService';
import { UserService } from './services/UserService';
import { AuthView } from './views/AuthView';
import { DashboardView } from './views/DashboardView';
import { HomeView } from './views/HomeView';

function registerServiceWorker(): void {
  if (
    !('serviceWorker' in navigator) ||
    (window.location.protocol !== 'https:' &&
      window.location.protocol !== 'http:')
  ) {
    return;
  }

  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration is progressive; fail silently if blocked.
    });
  });
}

async function bootstrap(): Promise<void> {
  const root = document.getElementById('app');
  if (!root) {
    throw new Error('Root element #app was not found in index.html.');
  }

  const router = new Router();
  const sqliteService = new SqliteService();
  const authService = new AuthService();
  const userService = new UserService();
  const encryptionService = new EncryptionService();

  const homeView = new HomeView(root);
  const authView = new AuthView(homeView, root);
  const dashboardView = new DashboardView(homeView, root);

  // Keep top navbar & bottom nav synchronized with auth session changes
  authService.subscribe((user) => {
    homeView.setCurrentUser(user);
  });

  const homeController = new HomeController(
    sqliteService,
    encryptionService,
    homeView
  );
  const authController = new AuthController(
    router,
    authService,
    sqliteService,
    authView
  );
  const dashboardController = new DashboardController(
    router,
    authService,
    userService,
    sqliteService,
    dashboardView,
    homeView
  );

  await authService.ensureSessionLoaded();

  registerWebRoutes(router, homeController, authController, dashboardController);
  router.start();
  registerServiceWorker();
}

void bootstrap();
