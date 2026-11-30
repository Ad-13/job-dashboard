import { QueryClient } from '@tanstack/react-query';
import {
  type ApplicationRepository,
  createApplicationRepository,
  SAMPLE_APPLICATION_ROWS,
} from '@/entities/application';
import {
  createVacancyRepository,
  SAMPLE_VACANCY_ROWS,
  type VacancyRepository,
} from '@/entities/vacancy';
import { createClaudeSheetTransport, isRetryableError } from '@/shared/api/claude-sheet-transport';
import { createFakeSheetTransport } from '@/shared/api/fake-sheet-transport';
import { createBatchingSheetClient, type SheetTransport } from '@/shared/api/sheet-client';
import { env } from '@/shared/config/env';
import { SHEET_RANGES, SPREADSHEET_ID } from '@/shared/config/sheet';

/** Everything the app needs from the outside world, created once at startup. */
export interface AppDeps {
  queryClient: QueryClient;
  vacancies: VacancyRepository;
  applications: ApplicationRepository;
}

export function createSampleTransport(latencyMs = 0): SheetTransport {
  return createFakeSheetTransport(
    {
      [SHEET_RANGES.vacancies]: SAMPLE_VACANCY_ROWS,
      [SHEET_RANGES.applications]: SAMPLE_APPLICATION_ROWS,
    },
    { latencyMs },
  );
}

export function createAppDeps(transport?: SheetTransport): AppDeps {
  const sheetTransport =
    transport ??
    (env.VITE_DATA_SOURCE === 'sheets'
      ? createClaudeSheetTransport(SPREADSHEET_ID)
      : createSampleTransport(250));
  const client = createBatchingSheetClient(sheetTransport);

  return {
    // Sheet data changes only when the chat or the user edits it: one minute of freshness
    // avoids refetching on every page switch, and a refocus pulls in edits made in the chat.
    queryClient: new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60_000,
          refetchOnWindowFocus: true,
          // One retry for transient failures; a missing connector or lapsed login will not fix itself.
          retry: (failureCount, error) => failureCount < 1 && isRetryableError(error),
        },
      },
    }),
    vacancies: createVacancyRepository(client),
    applications: createApplicationRepository(client),
  };
}
