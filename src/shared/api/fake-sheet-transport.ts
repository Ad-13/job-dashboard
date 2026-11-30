import type { SheetRow, SheetTransport } from './sheet-client';

/**
 * In-memory stand-in for Google Sheets, used in `npm run dev`, Vitest and Playwright.
 * It keeps the same contract as the real transport, so the whole data path
 * (batching, parsing, queries) is exercised without a network.
 */
export function createFakeSheetTransport(
  initial: Record<string, SheetRow[]>,
  options: { latencyMs?: number } = {},
): SheetTransport & { calls: number } {
  const data = new Map(Object.entries(initial).map(([range, rows]) => [range, [...rows]]));
  const wait = () => new Promise((resolve) => setTimeout(resolve, options.latencyMs ?? 0));

  return {
    calls: 0,
    async batchGet(ranges) {
      this.calls += 1;
      await wait();
      return Object.fromEntries(ranges.map((range) => [range, data.get(range) ?? []]));
    },
    async update(range, rows) {
      await wait();
      data.set(range, [...rows]);
    },
  };
}
