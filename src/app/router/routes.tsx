import type { RouteObject } from 'react-router';
import { applicationsQuery } from '@/entities/application';
import { contactsQuery } from '@/entities/contact';
import { dialogsQuery } from '@/entities/dialog';
import { vacanciesQuery } from '@/entities/vacancy';
import { AgentsPage } from '@/pages/agents';
import { AnalyticsPage } from '@/pages/analytics';
import { ApplicationDetailPage } from '@/pages/application-detail';
import { ApplicationsPage } from '@/pages/applications';
import { GuidePage } from '@/pages/guide';
import { NotFoundPage } from '@/pages/not-found';
import { PrepPage } from '@/pages/prep';
import { SettingsPage } from '@/pages/settings';
import { SHEET_TABS, SheetPage, sheetGridQuery } from '@/pages/sheet';
import { SourcesPage } from '@/pages/sources';
import { TodayPage } from '@/pages/today';
import { VacanciesPage } from '@/pages/vacancies';
import { VacancyDetailPage } from '@/pages/vacancy-detail';
import type { AppDeps } from '../deps';
import { AppShell } from '../layout/AppShell';
import { RouteError } from './RouteError';

// Pages are imported statically. The published Artifact is one inlined bundle, so lazy
// routes saved nothing there, and with code splitting off they resolved to undefined
// (no page rendered, no error). Revisit lazy routes when the app gets its own hosting.

/** No server rendering, so there is nothing to show before the first route loads. */
function NoFallback() {
  return null;
}

/**
 * Route table. Loaders only warm the query cache, so a page opens with its data instead of a spinner.
 * `staleTime: 'static'` in a loader means "use what is cached, fetch only if nothing is":
 * navigation never waits for a refetch; the page itself refreshes stale data in the background.
 * (This replaces the deprecated `ensureQueryData` in TanStack Query 5.10x.)
 * Loaders that need several datasets call them in parallel; the batching sheet
 * client turns that into a single request.
 */
export function createRoutes({
  queryClient,
  vacancies,
  applications,
  contacts,
  dialogs,
  sheet,
}: AppDeps): RouteObject[] {
  const loadVacancies = () =>
    queryClient.query({ ...vacanciesQuery(vacancies), staleTime: 'static' });
  const loadApplications = () =>
    queryClient.query({ ...applicationsQuery(applications), staleTime: 'static' });
  const loadContacts = () => queryClient.query({ ...contactsQuery(contacts), staleTime: 'static' });
  const loadDialogs = () => queryClient.query({ ...dialogsQuery(dialogs), staleTime: 'static' });
  const loadAll = () => Promise.all([loadVacancies(), loadApplications(), loadContacts()]);
  const loadApplicationsWithContacts = () => Promise.all([loadApplications(), loadContacts()]);
  // Both tabs at once: three ranges in one tick, one batch; switching tabs then never waits.
  const loadSheet = () =>
    Promise.all(
      SHEET_TABS.map((tab) =>
        queryClient.query({ ...sheetGridQuery(sheet, tab), staleTime: 'static' }),
      ),
    );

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
          Component: TodayPage,
        },
        {
          path: 'vacancies',
          loader: loadAll,
          ErrorBoundary: RouteError,
          Component: VacanciesPage,
        },
        {
          path: 'vacancies/:vacancyId',
          loader: loadAll,
          ErrorBoundary: RouteError,
          Component: VacancyDetailPage,
        },
        {
          path: 'applications',
          loader: loadApplicationsWithContacts,
          ErrorBoundary: RouteError,
          Component: ApplicationsPage,
        },
        {
          path: 'applications/:applicationId',
          loader: loadApplicationsWithContacts,
          ErrorBoundary: RouteError,
          Component: ApplicationDetailPage,
        },
        {
          path: 'prep',
          loader: loadDialogs,
          ErrorBoundary: RouteError,
          Component: PrepPage,
        },
        {
          path: 'sheet',
          loader: loadSheet,
          ErrorBoundary: RouteError,
          Component: SheetPage,
        },
        {
          path: 'analytics',
          loader: loadAll,
          ErrorBoundary: RouteError,
          Component: AnalyticsPage,
        },
        {
          path: 'agents',
          ErrorBoundary: RouteError,
          Component: AgentsPage,
        },
        {
          path: 'sources',
          ErrorBoundary: RouteError,
          Component: SourcesPage,
        },
        {
          path: 'guide',
          ErrorBoundary: RouteError,
          Component: GuidePage,
        },
        {
          path: 'settings',
          ErrorBoundary: RouteError,
          Component: SettingsPage,
        },
        {
          path: '*',
          Component: NotFoundPage,
        },
      ],
    },
  ];
}
