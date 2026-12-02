import { describe, expect, it } from 'vitest';
import { createFakeSheetTransport } from '@/shared/api/fake-sheet-transport';
import { createBatchingSheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { SAMPLE_CONTACT_ROWS } from '../model/sample-rows';
import { createContactRepository } from './contact-repository';

function setup() {
  const transport = createFakeSheetTransport({ [SHEET_RANGES.contacts]: SAMPLE_CONTACT_ROWS });
  const client = createBatchingSheetClient(transport);
  return { client, repository: createContactRepository(client) };
}

describe('contact repository', () => {
  it('adds a contact below the last row with status "To contact"', async () => {
    const { repository } = setup();
    await repository.create({
      company: 'Redcare Pharmacy',
      role: 'Fullstack Engineer',
      name: 'Sam Example',
      position: 'Recruiter',
      profileUrl: '',
      email: '',
      foundVia: 'Posting',
    });
    const added = (await repository.list()).items.find((c) => c.name === 'Sam Example');
    expect(added).toMatchObject({ rowNumber: 4, status: 'To contact', log: '' });
  });

  it('logs a touch: status, dates and one more log line', async () => {
    const { repository } = setup();
    const [alex] = (await repository.list()).items;
    if (!alex) throw new Error('sample row missing');
    await repository.logTouch(alex, {
      date: '2026-12-08',
      text: 'Second message',
      status: 'Replied',
      nextFollowUp: '',
    });
    const [after] = (await repository.list()).items;
    expect(after).toMatchObject({ status: 'Replied', lastContact: '2026-12-08', nextFollowUp: '' });
    expect(after?.log.split('\n')).toHaveLength(2);
  });

  it('refuses to write when the row now holds another person', async () => {
    const { repository } = setup();
    const [alex] = (await repository.list()).items;
    if (!alex) throw new Error('sample row missing');
    await expect(
      repository.updateStatus({ ...alex, name: 'Someone else' }, 'Closed'),
    ).rejects.toBeInstanceOf(StaleRowError);
  });
});
