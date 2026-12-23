import { Router } from '../core/Router';
import { AuthController } from '../controllers/AuthController';
import { DashboardController } from '../controllers/DashboardController';
import { HomeController } from '../controllers/HomeController';

/**
 * Register all application web routes in Laravel-style syntax.
 */
export function registerWebRoutes(
  router: Router,
  homeController: HomeController,
  authController: AuthController,
  dashboardController: DashboardController
): void {
  // Public pages
  router.get('/', () => homeController.index());
  router.get('/features', () => homeController.features());
  router.get('/records', ({ query }) =>
    homeController.records(query.get('q') ?? '')
  );
  router.get('/records/:id', ({ params }) =>
    homeController.showRecord(params.id ?? '')
  );
  router.get('/security', () => homeController.security());

  // Authentication portals
  router.get('/admin', () => authController.adminLogin());
  router.get('/login', () => authController.userLogin());

  // Admin Dashboard (User Management CRUD + Profile)
  router.get('/admin/dashboard', () => dashboardController.admin('overview'));
  router.get('/admin/users', () => dashboardController.admin('users'));
  router.get('/admin/profile', () => dashboardController.admin('profile'));

  // User Dashboard & Profile
  router.get('/dashboard', () => dashboardController.user('overview'));
  router.get('/profile', () => dashboardController.profile());

  router.notFound(({ path }) => homeController.notFound(path));
}
