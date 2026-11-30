import type { RouteObject } from 'react-router';
import { applicationsQuery } from '@/entities/application';
import { vacanciesQuery } from '@/entities/vacancy';
import type { AppDeps } from '../deps';
import { AppShell } from '../layout/AppShell';
import { RouteError } from './RouteError';

// Page modules load on first visit. Kept at module level: the loaders return components, they do not define them.
const page = {
  today: async () => (await import('@/pages/today')).TodayPage,
  vacancies: async () => (await import('@/pages/vacancies')).VacanciesPage,
  vacancyDetail: async () => (await import('@/pages/vacancy-detail')).VacancyDetailPage,
  applications: async () => (await import('@/pages/applications')).ApplicationsPage,
  applicationDetail: async () => (await import('@/pages/application-detail')).ApplicationDetailPage,
  analytics: async () => (await import('@/pages/analytics')).AnalyticsPage,
  agents: async () => (await import('@/pages/agents')).AgentsPage,
  settings: async () => (await import('@/pages/settings')).SettingsPage,
  notFound: async () => (await import('@/pages/not-found')).NotFoundPage,
};

/** No server rendering, so there is nothing to show before the first route loads. */
function NoFallback() {
  return null;
}

/**
 * Route table. Page code is lazy (loaded when first opened); loaders are eager and
 * only warm the query cache, so a page opens with its data instead of a spinner.
 * `staleTime: 'static'` in a loader means "use what is cached, fetch only if nothing is":
 * navigation never waits for a refetch; the page itself refreshes stale data in the background.
 * (This replaces the deprecated `ensureQueryData` in TanStack Query 5.10x.)
 * Loaders that need several datasets call them in parallel; the batching sheet
 * client turns that into a single request.
 */
export function createRoutes({ queryClient, vacancies, applications }: AppDeps): RouteObject[] {
  const loadVacancies = () =>
    queryClient.query({ ...vacanciesQuery(vacancies), staleTime: 'static' });
  const loadApplications = () =>
    queryClient.query({ ...applicationsQuery(applications), staleTime: 'static' });
  const loadAll = () => Promise.all([loadVacancies(), loadApplications()]);

  return [
    {
      path: '/',
      Component: AppShell,
      ErrorBoundary: RouteError,
      HydrateFallback: NoFallback,
      children: [
        {
          index: true,
          loader: loadAll,
          ErrorBoundary: RouteError,
          lazy: { Component: page.today },
        },
        {
          path: 'vacancies',
          loader: loadVacancies,
          ErrorBoundary: RouteError,
          lazy: { Component: page.vacancies },
        },
        {
          path: 'vacancies/:vacancyId',
          loader: loadVacancies,
          ErrorBoundary: RouteError,
          lazy: {
            Component: page.vacancyDetail,
          },
        },
        {
          path: 'applications',
          loader: loadApplications,
          ErrorBoundary: RouteError,
          lazy: { Component: page.applications },
        },
        {
          path: 'applications/:applicationId',
          loader: loadApplications,
          ErrorBoundary: RouteError,
          lazy: { Component: page.applicationDetail },
        },
        {
          path: 'analytics',
          loader: loadAll,
          ErrorBoundary: RouteError,
          lazy: { Component: page.analytics },
        },
        {
          path: 'agents',
          ErrorBoundary: RouteError,
          lazy: { Component: page.agents },
        },
        {
          path: 'settings',
          ErrorBoundary: RouteError,
          lazy: { Component: page.settings },
        },
        {
          path: '*',
          lazy: { Component: page.notFound },
        },
      ],
    },
  ];
}
