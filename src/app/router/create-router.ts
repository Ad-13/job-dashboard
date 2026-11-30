import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router';
import { env } from '@/shared/config/env';
import { readLastLocation, rememberLocation } from './last-location';

/**
 * The only file that knows about the hosting platform.
 * - Artifact build: memory history (the host owns the address bar) + last location restore.
 * - Dev, tests, own hosting later: normal browser history with real URLs.
 * Everything else uses standard <Link to="/vacancies/42"> and useParams().
 */
export function createAppRouter(routes: RouteObject[]) {
  if (env.VITE_HISTORY === 'memory') {
    const router = createMemoryRouter(routes, { initialEntries: [readLastLocation()] });
    router.subscribe((state) => rememberLocation(state.location));
    return router;
  }
  return createBrowserRouter(routes);
}
