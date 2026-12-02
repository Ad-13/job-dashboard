import type { SheetRow } from '@/shared/api/sheet-client';

export const SHEET_TABS = ['vacancies', 'applications', 'contacts'] as const;
export type SheetTab = (typeof SHEET_TABS)[number];

/** A block of whole columns read from row 2 (the header) down. Single letters are enough: B..R. */
interface ColumnBlock {
  from: string;
  to: string;
}

/**
 * What the Sheet page shows per tab. Column O of Vacancies (the full posting text) is left out:
 * it is several screens per cell, and each vacancy already shows it in its drawer.
 * Leaving it out also keeps the read small: B..N and P..W instead of B..W.
 */
export const SHEET_VIEW: Record<SheetTab, { label: string; tab: string; blocks: ColumnBlock[] }> = {
  vacancies: {
    label: 'Vacancies',
    tab: 'Vacancies',
    blocks: [
      { from: 'B', to: 'N' },
      { from: 'P', to: 'W' },
    ],
  },
  applications: { label: 'Applications', tab: 'Applications', blocks: [{ from: 'B', to: 'R' }] },
  contacts: { label: 'Contacts', tab: 'Contacts', blocks: [{ from: 'B', to: 'L' }] },
};

/** Row 2 holds the headers (row 1 is a spacer), so data starts at row 3. */
export const HEADER_ROW = 2;

export const blockRange = (tab: string, { from, to }: ColumnBlock) =>
  `${tab}!${from}${HEADER_ROW}:${to}`;

export interface SheetGrid {
  columns: Array<{ letter: string; header: string }>;
  rows: Array<{ rowNumber: number; cells: string[] }>;
}

const letters = ({ from, to }: ColumnBlock) => {
  const start = from.charCodeAt(0);
  return Array.from({ length: to.charCodeAt(0) - start + 1 }, (_, i) =>
    String.fromCharCode(start + i),
  );
};

/**
 * Glues column blocks side by side into one grid with real sheet coordinates.
 * The API drops trailing empty cells and rows, so every cell is padded back to the block width;
 * rows that are empty in every block are skipped (gaps left after deletes).
 */
export function buildGrid(parts: Array<ColumnBlock & { rows: readonly SheetRow[] }>): SheetGrid {
  const columns = parts.flatMap((part) =>
    letters(part).map((letter, i) => ({ letter, header: part.rows[0]?.[i] ?? '' })),
  );
  const height = Math.max(0, ...parts.map((part) => part.rows.length));
  const rows: SheetGrid['rows'] = [];
  for (let r = 1; r < height; r++) {
    const cells = parts.flatMap((part) => letters(part).map((_, i) => part.rows[r]?.[i] ?? ''));
    if (cells.some((cell) => cell !== '')) rows.push({ rowNumber: HEADER_ROW + r, cells });
  }
  return { columns, rows };
}
