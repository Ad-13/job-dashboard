import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, type ReactNode, Suspense } from 'react';
import { ApplicationRepositoryContext } from '@/entities/application';
import { ContactRepositoryContext } from '@/entities/contact';
import { DialogRepositoryContext } from '@/entities/dialog';
import { DocumentReaderContext } from '@/entities/document';
import { VacancyRepositoryContext } from '@/entities/vacancy';
import { SheetClientContext } from '@/shared/api/sheet-client-context';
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
          <ContactRepositoryContext value={deps.contacts}>
            <DialogRepositoryContext value={deps.dialogs}>
              <SheetClientContext value={deps.sheet}>
                <DocumentReaderContext value={deps.documents}>
                  <ToastProvider>{children}</ToastProvider>
                </DocumentReaderContext>
              </SheetClientContext>
            </DialogRepositoryContext>
          </ContactRepositoryContext>
        </ApplicationRepositoryContext>
      </VacancyRepositoryContext>
      <Suspense>
        <QueryDevtools />
      </Suspense>
    </QueryClientProvider>
  );
}
