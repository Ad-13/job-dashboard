import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SAMPLE_APPLICATION_ROWS } from '@/entities/application';
import { SAMPLE_VACANCY_ROWS } from '@/entities/vacancy';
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
});
