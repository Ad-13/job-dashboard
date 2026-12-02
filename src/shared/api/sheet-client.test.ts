import { describe, expect, it } from 'vitest';
import { createFakeSheetTransport } from './fake-sheet-transport';
import { createBatchingSheetClient } from './sheet-client';

describe('createBatchingSheetClient', () => {
  it('sends reads made in the same tick as one batch request', async () => {
    const transport = createFakeSheetTransport({ 'A!B3:C': [['a']], 'B!B3:C': [['b']] });
    const client = createBatchingSheetClient(transport);

    const [first, second, again] = await Promise.all([
      client.read('A!B3:C'),
      client.read('B!B3:C'),
      client.read('A!B3:C'),
    ]);

    expect(transport.calls).toBe(1);
    expect(first).toEqual([['a']]);
    expect(second).toEqual([['b']]);
    expect(again).toEqual([['a']]);
  });

  it('rejects every pending read when the batch fails', async () => {
    const client = createBatchingSheetClient({
      batchGet: () => Promise.reject(new Error('offline')),
      update: () => Promise.resolve(),
      deleteRow: () => Promise.resolve(),
    });

    await expect(Promise.all([client.read('A'), client.read('B')])).rejects.toThrow('offline');
  });
});
