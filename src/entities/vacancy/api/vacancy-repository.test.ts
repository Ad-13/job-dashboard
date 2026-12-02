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

  it('stamps the applied date in column V and clears it when the status moves on', async () => {
    const repository = setup();
    const target = (await repository.list()).items[1];
    if (!target) throw new Error('sample data missing');

    await repository.updateStatus(target, 'applied', '2026-12-02');
    const applied = (await repository.list()).items.find((v) => v.id === target.id);
    expect(applied?.appliedOn).toBe('2026-12-02');

    if (!applied) throw new Error('row lost');
    await repository.updateStatus(applied, 'applied', '2026-12-05');
    expect((await repository.list()).items.find((v) => v.id === target.id)?.appliedOn).toBe(
      '2026-12-02',
    );

    await repository.updateStatus(applied, 'skipped', '2026-12-05');
    expect((await repository.list()).items.find((v) => v.id === target.id)?.appliedOn).toBe('');
  });

  it('stars a vacancy in column W and deletes a row, refusing applied ones', async () => {
    const repository = setup();
    const { items } = await repository.list();
    const [first, second] = items;
    if (!first || !second) throw new Error('sample data missing');
    expect(first.starred).toBe(true);

    await repository.updateStarred(second, true);
    expect((await repository.list()).items.find((v) => v.id === second.id)?.starred).toBe(true);

    await repository.remove(first);
    const after = (await repository.list()).items;
    expect(after.some((v) => v.id === first.id)).toBe(false);
    expect(after[0]?.id).toBe(second.id);
    expect(after[0]?.rowNumber).toBe(3);

    await expect(repository.remove({ ...second, rowNumber: 3, status: 'applied' })).rejects.toThrow(
      /Applied vacancies stay/,
    );
  });

  it('refuses to write when the row now holds another vacancy', async () => {
    const repository = setup();
    await expect(
      repository.updateStatus({ rowNumber: 3, link: 'https://example.com/other' }, 'applied'),
    ).rejects.toBeInstanceOf(StaleRowError);
  });
});
