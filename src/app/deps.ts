import { QueryClient } from '@tanstack/react-query';
import {
  type ApplicationRepository,
  createApplicationRepository,
  SAMPLE_APPLICATION_HEADER,
  SAMPLE_APPLICATION_ROWS,
} from '@/entities/application';
import {
  type ContactRepository,
  createContactRepository,
  SAMPLE_CONTACT_HEADER,
  SAMPLE_CONTACT_ROWS,
} from '@/entities/contact';
import { SAMPLE_DOCUMENTS } from '@/entities/document';
import {
  createVacancyRepository,
  SAMPLE_VACANCY_HEADER,
  SAMPLE_VACANCY_ROWS,
  type VacancyRepository,
} from '@/entities/vacancy';
import { createClaudeSheetTransport } from '@/shared/api/claude-sheet-transport';
import { isRetryableError } from '@/shared/api/connector-error';
import {
  createClaudeDocumentReader,
  createFakeDocumentReader,
  type DocumentReader,
} from '@/shared/api/document-reader';
import { createFakeSheetTransport } from '@/shared/api/fake-sheet-transport';
import {
  createBatchingSheetClient,
  type SheetClient,
  type SheetTransport,
} from '@/shared/api/sheet-client';
import { env } from '@/shared/config/env';
import { SHEET_RANGES, SPREADSHEET_ID } from '@/shared/config/sheet';

/** Everything the app needs from the outside world, created once at startup. */
export interface AppDeps {
  queryClient: QueryClient;
  vacancies: VacancyRepository;
  applications: ApplicationRepository;
  contacts: ContactRepository;
  /** The raw sheet, for the read-only Sheet page. */
  sheet: SheetClient;
  /** CVs and letters from Google Drive, for the read-only document reader. */
  documents: DocumentReader;
}

export function createSampleTransport(latencyMs = 0): SheetTransport {
  return createFakeSheetTransport(
    {
      'Vacancies!B2:W2': [SAMPLE_VACANCY_HEADER],
      [SHEET_RANGES.vacancies]: SAMPLE_VACANCY_ROWS,
      'Applications!B2:R2': [SAMPLE_APPLICATION_HEADER],
      [SHEET_RANGES.applications]: SAMPLE_APPLICATION_ROWS,
      'Contacts!B2:L2': [SAMPLE_CONTACT_HEADER],
      [SHEET_RANGES.contacts]: SAMPLE_CONTACT_ROWS,
    },
    { latencyMs },
  );
}

export function createAppDeps(
  transport?: SheetTransport,
  documentReader?: DocumentReader,
): AppDeps {
  const sheetTransport =
    transport ??
    (env.VITE_DATA_SOURCE === 'sheets'
      ? createClaudeSheetTransport(SPREADSHEET_ID)
      : createSampleTransport(250));
  const documents =
    documentReader ??
    (env.VITE_DATA_SOURCE === 'sheets'
      ? createClaudeDocumentReader()
      : createFakeDocumentReader(SAMPLE_DOCUMENTS, { latencyMs: 250 }));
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
    contacts: createContactRepository(client),
    sheet: client,
    documents,
  };
}
