import { describe, expect, it } from 'vitest';
import { buildGrid } from './grid';

describe('buildGrid', () => {
  it('joins column blocks, keeps sheet row numbers and pads trimmed cells', () => {
    const grid = buildGrid([
      { from: 'B', to: 'C', rows: [['Found', 'Company'], ['2026-12-01', 'airfocus'], [], ['x']] },
      { from: 'P', to: 'Q', rows: [['CV', 'Cover letter'], ['https://cv']] },
    ]);

    expect(grid.columns.map((c) => `${c.letter}:${c.header}`)).toEqual([
      'B:Found',
      'C:Company',
      'P:CV',
      'Q:Cover letter',
    ]);
    expect(grid.rows).toEqual([
      { rowNumber: 3, cells: ['2026-12-01', 'airfocus', 'https://cv', ''] },
      { rowNumber: 5, cells: ['x', '', '', ''] },
    ]);
  });
});
