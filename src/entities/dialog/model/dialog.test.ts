import { describe, expect, it } from 'vitest';
import { parseRows } from '@/shared/api/parse-rows';
import { DialogSchema, dialogFromRow, messagesFromCell, originalLines, splitTags } from './dialog';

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
    // The old shape kept the better answer on the line; it becomes its own review entry after it.
    expect(items[0]?.messages.map((m) => [m.kind, m.text, m.review ?? false])).toEqual([
      ['line', 'Hi', false],
      ['line', 'Hallo', false],
      ['better', 'Guten Tag', true],
    ]);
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
    expect(items[0]?.messages).toEqual([
      { id: 'm1', from: 'them', kind: 'line', text: 'Wann können Sie anfangen?' },
      { id: 'm1-note', from: 'them', kind: 'note', text: 'Asked twice', review: true },
    ]);
  });

  it('keeps the original lines apart from rehearsed ones', () => {
    const messages = [
      { id: 'a', from: 'them' as const, kind: 'line' as const, text: 'Q' },
      { id: 'b', from: 'me' as const, kind: 'line' as const, text: 'A' },
      { id: 'c', from: 'me' as const, kind: 'better' as const, text: 'A2', review: true },
      { id: 'd', from: 'them' as const, kind: 'line' as const, text: 'Q2?', review: true },
    ];
    expect(originalLines(messages).map((m) => m.id)).toEqual(['a', 'b']);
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
