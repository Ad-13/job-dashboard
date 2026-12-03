import { describe, expect, it } from 'vitest';
import { createFakeSheetTransport } from '@/shared/api/fake-sheet-transport';
import { createBatchingSheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { SAMPLE_APPLICATION_ROWS } from '../model/sample-rows';
import { companyCell, createApplicationRepository } from './application-repository';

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

  it('adds a sent vacancy once, with a follow-up in 14 days', async () => {
    const { repository } = setup();
    const input = {
      dateApplied: '2026-12-02',
      company: 'Neuffer',
      role: 'Frontend Developer',
      location: 'Stuttgart',
      source: 'LinkedIn',
      postingDate: '2026-12-01',
      link: 'https://example.com/job',
      cvUrl: '',
      letterUrl: '',
      salary: '',
    };

    expect(await repository.create(input)).toBe(true);
    expect(await repository.create({ ...input, company: ' neuffer ' })).toBe(false);

    const added = (await repository.list()).items.find((a) => a.company === 'Neuffer');
    expect(added).toMatchObject({ status: 'Applied', nextStepDate: '2026-12-16', reason: '' });
  });

  it('starts a new day with a separator row that the list skips', async () => {
    const { client, repository } = setup();
    const before = await repository.list();
    await repository.create({
      dateApplied: '2027-01-04',
      company: 'Acme',
      role: 'Frontend Developer',
      location: '',
      source: '',
      postingDate: '',
      link: '',
      cvUrl: '',
      letterUrl: '',
      salary: '',
    });
    const after = await repository.list();
    expect(after.invalid).toEqual(before.invalid);
    expect(after.items).toHaveLength(before.items.length + 1);
    const acme = after.items.find((a) => a.company === 'Acme');
    // Month row and day row sit right above the new application.
    const labels = await client.read(
      `Applications!B${(acme?.rowNumber ?? 0) - 2}:B${(acme?.rowNumber ?? 0) - 1}`,
    );
    expect(labels).toEqual([["'January 2027"], ["'2027-01-04"]]);
  });

  it('links the company name to its website when the vacancy has one', () => {
    expect(companyCell('Divio', 'https://www.divio.com')).toBe(
      '=HYPERLINK("https://www.divio.com","Divio")',
    );
    expect(companyCell('Say "Hi" GmbH', 'https://hi.de')).toBe(
      '=HYPERLINK("https://hi.de","Say ""Hi"" GmbH")',
    );
    expect(companyCell('Divio', '')).toBe('Divio');
    expect(companyCell('Divio', 'javascript:alert(1)')).toBe('Divio');
  });

  it('keeps a reason only while the process is closed', async () => {
    const { repository } = setup();
    const [divio] = (await repository.list()).items;
    if (!divio) throw new Error('sample row missing');

    await repository.updateStatus(divio, 'Rejected');
    await repository.updateReason(divio, 'Role closed');
    expect((await repository.list()).items[0]?.reason).toBe('Role closed');

    await repository.updateStatus({ ...divio, reason: 'Role closed' }, 'HR call');
    expect((await repository.list()).items[0]?.reason).toBe('');
  });

  it('refuses to write when the row holds another application', async () => {
    const { repository } = setup();
    await expect(
      repository.updateStatus({ rowNumber: 3, company: 'Someone else', role: 'Dev' }, 'Offer'),
    ).rejects.toBeInstanceOf(StaleRowError);
  });
});
