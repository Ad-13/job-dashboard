import { parseA1 } from './a1';
import type { SheetRow, SheetTransport } from './sheet-client';

/**
 * In-memory stand-in for Google Sheets, used in `npm run dev`, Vitest and Playwright.
 * It stores whole tabs as grids and answers any A1 range, so reads and cell writes
 * (status changes) behave like the real sheet without a network.
 */
export function createFakeSheetTransport(
  initial: Record<string, SheetRow[]>,
  options: { latencyMs?: number } = {},
): SheetTransport & { calls: number } {
  const tabs = new Map<string, string[][]>();
  for (const [range, rows] of Object.entries(initial)) {
    const { tab, startCol, startRow } = parseA1(range);
    const grid = tabs.get(tab) ?? [];
    rows.forEach((row, i) => {
      const index = startRow - 1 + i;
      const target = grid[index] ?? [];
      grid[index] = target;
      row.forEach((cell, j) => {
        target[startCol + j] = cell;
      });
    });
    tabs.set(tab, grid);
  }
  const wait = () => new Promise((resolve) => setTimeout(resolve, options.latencyMs ?? 0));

  function read(range: string): SheetRow[] {
    const { tab, startCol, startRow, endCol, endRow } = parseA1(range);
    const grid = tabs.get(tab) ?? [];
    const last = endRow ?? grid.length;
    const rows: string[][] = [];
    for (let r = startRow - 1; r < last; r++) {
      const row = grid[r] ?? [];
      const cells = Array.from(
        { length: endCol - startCol + 1 },
        (_, j) => row[startCol + j] ?? '',
      );
      while (cells.length && cells.at(-1) === '') cells.pop(); // the API drops trailing empty cells
      rows.push(cells);
    }
    while (rows.length && rows.at(-1)?.length === 0) rows.pop();
    return rows;
  }

  return {
    calls: 0,
    async batchGet(ranges) {
      this.calls += 1;
      await wait();
      return Object.fromEntries(ranges.map((range) => [range, read(range)]));
    },
    async update(range, rows) {
      await wait();
      const { tab, startCol, startRow } = parseA1(range);
      const grid = tabs.get(tab) ?? [];
      rows.forEach((row, i) => {
        const index = startRow - 1 + i;
        const target = grid[index] ?? [];
        grid[index] = target;
        row.forEach((cell, j) => {
          target[startCol + j] = cell;
        });
      });
      tabs.set(tab, grid);
    },
    async deleteRow(tab, rowNumber) {
      await wait();
      tabs.get(tab)?.splice(rowNumber - 1, 1);
    },
  };
}
