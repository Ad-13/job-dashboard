import { describe, expect, it } from 'vitest';
import { createFakeSheetTransport } from '@/shared/api/fake-sheet-transport';
import { createBatchingSheetClient } from '@/shared/api/sheet-client';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { SAMPLE_VACANCY_ROWS } from '../model/sample-rows';
import { createVacancyRepository, StaleRowError } from './vacancy-repository';

function setup() {
  const transport = createFakeSheetTransport({ [SHEET_RANGES.vacancies]: SAMPLE_VACANCY_ROWS });
  return createVacancyRepository(createBatchingSheetClient(transport));
}

describe('vacancy repository', () => {
  it('writes the status into the row of that vacancy', async () => {
    const repository = setup();
    const { items } = await repository.list();
    const target = items[1];
    if (!target) throw new Error('sample data missing');

    await repository.updateStatus(target, 'skipped');

    const after = await repository.list();
    expect(after.items.find((v) => v.id === target.id)?.status).toBe('skipped');
    expect(after.items.filter((v) => v.status === 'skipped')).toHaveLength(1);
  });

  it('saves notes into column R and keeps the generated document links', async () => {
    const repository = setup();
    const { items } = await repository.list();
    const target = items[0];
    if (!target) throw new Error('sample data missing');

    await repository.updateNotes(target, 'Called HR on Monday');

    const after = (await repository.list()).items.find((v) => v.id === target.id);
    expect(after?.notes).toBe('Called HR on Monday');
    expect(after?.cvUrl).toBe(target.cvUrl);
    expect(after?.letterUrl).toBe(target.letterUrl);
  });

  it('refuses to write when the row now holds another vacancy', async () => {
    const repository = setup();
    await expect(
      repository.updateStatus({ rowNumber: 3, link: 'https://example.com/other' }, 'applied'),
    ).rejects.toBeInstanceOf(StaleRowError);
  });
});
