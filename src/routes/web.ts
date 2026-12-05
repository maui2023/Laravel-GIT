import { Router } from '../core/Router';
import { HomeController } from '../controllers/HomeController';

/**
 * Register all application web routes in Laravel-style syntax.
 */
export function registerWebRoutes(
  router: Router,
  controller: HomeController
): void {
  router.get('/', () => controller.index());
  router.get('/features', () => controller.features());
  router.get('/records', ({ query }) =>
    controller.records(query.get('q') ?? '')
  );
  router.get('/records/:id', ({ params }) =>
    controller.showRecord(params.id ?? '')
  );
  router.get('/security', () => controller.security());

  router.notFound(({ path }) => controller.notFound(path));
}
