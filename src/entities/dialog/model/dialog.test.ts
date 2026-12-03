import { describe, expect, it } from 'vitest';
import { parseRows } from '@/shared/api/parse-rows';
import { DialogSchema, dialogFromRow, messagesFromCell, splitTags } from './dialog';

describe('dialog rows', () => {
  it('reads messages from the JSON cell and tags from "; "', () => {
    const { items } = parseRows(
      [
        [
          'Call',
          'Acme',
          'Phone screen',
          '2026-12-03',
          '',
          'relocation; German',
          '',
          '[{"id":"m1","from":"them","text":"Hi"},{"id":"m2","from":"me","text":"Hallo","better":"Guten Tag"}]',
        ],
      ],
      dialogFromRow,
      DialogSchema,
    );
    expect(items[0]?.messages).toHaveLength(2);
    expect(items[0]?.messages[1]?.better).toBe('Guten Tag');
    expect(items[0]?.tags).toEqual(['relocation', 'German']);
    expect(items[0]?.outcome).toBe('Open');
  });

  it('keeps review notes on any line, next to the original text', () => {
    const { items } = parseRows(
      [
        [
          'Call',
          'Acme',
          'Phone screen',
          '2026-12-03',
          'Mixed',
          '',
          '',
          '[{"id":"m1","from":"them","text":"Wann können Sie anfangen?","note":"Asked twice"}]',
        ],
      ],
      dialogFromRow,
      DialogSchema,
    );
    expect(items[0]?.messages[0]).toMatchObject({
      text: 'Wann können Sie anfangen?',
      note: 'Asked twice',
    });
  });

  it('skips a row whose messages cell is not our JSON instead of dropping lines silently', () => {
    const { items, invalid } = parseRows(
      [['Call', '', 'Practice', '', '', '', '', 'not json']],
      dialogFromRow,
      DialogSchema,
    );
    expect(items).toHaveLength(0);
    expect(invalid).toHaveLength(1);
  });

  it('treats an empty cell as no messages', () => {
    expect(messagesFromCell('')).toEqual([]);
    expect(splitTags(' a ;; b ')).toEqual(['a', 'b']);
  });
});
