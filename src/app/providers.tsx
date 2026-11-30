import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, type ReactNode, Suspense } from 'react';
import { ApplicationRepositoryContext } from '@/entities/application';
import { VacancyRepositoryContext } from '@/entities/vacancy';
import { ToastProvider } from '@/shared/ui';
import type { AppDeps } from './deps';

// Devtools are loaded only in development, so they never reach the published bundle.
const QueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
    )
  : () => null;

export function AppProviders({ deps, children }: { deps: AppDeps; children: ReactNode }) {
  return (
    <QueryClientProvider client={deps.queryClient}>
      <VacancyRepositoryContext value={deps.vacancies}>
        <ApplicationRepositoryContext value={deps.applications}>
          <ToastProvider>{children}</ToastProvider>
        </ApplicationRepositoryContext>
      </VacancyRepositoryContext>
      <Suspense>
        <QueryDevtools />
      </Suspense>
    </QueryClientProvider>
  );
}
