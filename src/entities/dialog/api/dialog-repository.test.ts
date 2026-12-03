import { describe, expect, it } from 'vitest';
import { createFakeSheetTransport } from '@/shared/api/fake-sheet-transport';
import { createBatchingSheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { PREP_RANGES } from '@/shared/config/sheet';
import { SAMPLE_DIALOG_ROWS } from '../model/sample-rows';
import { createDialogRepository } from './dialog-repository';

function setup() {
  const transport = createFakeSheetTransport({ [PREP_RANGES.dialogs]: SAMPLE_DIALOG_ROWS });
  return createDialogRepository(createBatchingSheetClient(transport));
}

describe('dialog repository', () => {
  it('creates a conversation below the last row and returns its row number', async () => {
    const repository = setup();
    const row = await repository.create({
      title: 'Salary talk',
      company: 'Acme',
      kind: 'Practice',
      date: '2026-12-03',
      outcome: 'Open',
    });
    expect(row).toBe(5);
    const added = (await repository.list()).items.find((d) => d.rowNumber === 5);
    expect(added).toMatchObject({ title: 'Salary talk', messages: [] });
  });

  it('saves messages with a better answer and reads them back', async () => {
    const repository = setup();
    const [first] = (await repository.list()).items;
    if (!first) throw new Error('no sample row');
    await repository.saveMessages(first, [
      ...first.messages,
      { id: 'm3', from: 'them', text: 'When can you start?' },
      { id: 'm4', from: 'me', text: 'Sofort.', better: 'Ich kann sofort anfangen.' },
    ]);
    const again = (await repository.list()).items[0];
    expect(again?.messages.map((m) => m.id)).toEqual(['m1', 'm2', 'm3', 'm4']);
    expect(again?.messages[3]?.better).toBe('Ich kann sofort anfangen.');
  });

  it('refuses to write when the row changed in the sheet', async () => {
    const repository = setup();
    const [first] = (await repository.list()).items;
    if (!first) throw new Error('no sample row');
    await expect(
      repository.saveMessages({ ...first, title: 'Another title' }, []),
    ).rejects.toBeInstanceOf(StaleRowError);
  });
});
