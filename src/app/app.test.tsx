import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SAMPLE_APPLICATION_ROWS } from '@/entities/application';
import { SAMPLE_DOCUMENTS } from '@/entities/document';
import { SAMPLE_VACANCY_ROWS } from '@/entities/vacancy';
import { createFakeDocumentReader } from '@/shared/api/document-reader';
import { createFakeSheetTransport } from '@/shared/api/fake-sheet-transport';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { createAppDeps } from './deps';
import { AppProviders } from './providers';
import { createRoutes } from './router/routes';

describe('app', () => {
  it('opens Today with data loaded through a single sheet request', async () => {
    const transport = createFakeSheetTransport({
      [SHEET_RANGES.vacancies]: SAMPLE_VACANCY_ROWS,
      [SHEET_RANGES.applications]: SAMPLE_APPLICATION_ROWS,
    });
    const deps = createAppDeps(transport);
    const router = createMemoryRouter(createRoutes(deps), { initialEntries: ['/'] });

    render(
      <AppProviders deps={deps}>
        <RouterProvider router={router} />
      </AppProviders>,
    );

    expect(await screen.findByRole('heading', { level: 1, name: /^Today/ })).toBeInTheDocument();
    expect(screen.getByText(/2 strong matches to apply to/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /job-application-package/ })).toHaveLength(3);
    expect(transport.calls).toBe(1);
  });

  it('reads a CV in place from ?doc=, as markdown without unsafe links', async () => {
    const deps = createAppDeps(
      createFakeSheetTransport({
        [SHEET_RANGES.vacancies]: SAMPLE_VACANCY_ROWS,
        [SHEET_RANGES.applications]: SAMPLE_APPLICATION_ROWS,
      }),
      createFakeDocumentReader(SAMPLE_DOCUMENTS),
    );
    const router = createMemoryRouter(createRoutes(deps), {
      initialEntries: ['/vacancies?doc=example-cv'],
    });

    render(
      <AppProviders deps={deps}>
        <RouterProvider router={router} />
      </AppProviders>,
    );

    const dialog = await screen.findByRole('dialog', { name: 'Sample_CV_Northwind' });
    expect(
      within(dialog).getByRole('heading', { name: 'PROFESSIONAL SUMMARY' }),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('Frontend: React, TypeScript, Next.js')).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: 'github.com/ad-13' })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(within(dialog).queryByRole('link', { name: 'unsafe' })).toBeNull();
  });
});
