import { describe, expect, it } from 'vitest';
import { createFakeSheetTransport } from '@/shared/api/fake-sheet-transport';
import { createBatchingSheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { SAMPLE_APPLICATION_ROWS } from '../model/sample-rows';
import { createApplicationRepository } from './application-repository';

function setup() {
  const transport = createFakeSheetTransport({
    [SHEET_RANGES.applications]: SAMPLE_APPLICATION_ROWS,
  });
  const client = createBatchingSheetClient(transport);
  return { client, repository: createApplicationRepository(client) };
}

describe('application repository', () => {
  it('writes the status into column L of the checked row', async () => {
    const { client, repository } = setup();
    const [divio] = (await repository.list()).items;
    if (!divio) throw new Error('sample row missing');

    await repository.updateStatus(divio, 'HR call');

    expect(await client.read(`Applications!L${divio.rowNumber}`)).toEqual([['HR call']]);
  });

  it('refuses to write when the row holds another application', async () => {
    const { repository } = setup();
    await expect(
      repository.updateStatus({ rowNumber: 3, company: 'Someone else', role: 'Dev' }, 'Offer'),
    ).rejects.toBeInstanceOf(StaleRowError);
  });
});
