import type { z } from 'zod';
import { FIRST_DATA_ROW } from '@/shared/config/sheet';
import type { SheetRow } from './sheet-client';

export interface InvalidRow {
  rowNumber: number;
  message: string;
}

export interface ParsedRows<T> {
  items: T[];
  invalid: InvalidRow[];
}

/**
 * Turns raw sheet rows into typed records. Rows edited by hand can be broken;
 * a broken row is reported (and shown as a warning in the UI) instead of
 * failing the whole page. Fully empty rows are skipped.
 */
export function parseRows<T>(
  rows: readonly SheetRow[],
  toRecord: (row: SheetRow, rowNumber: number) => unknown,
  schema: z.ZodType<T>,
): ParsedRows<T> {
  const items: T[] = [];
  const invalid: InvalidRow[] = [];

  rows.forEach((row, index) => {
    if (row.every((cell) => cell.trim() === '')) return;
    const rowNumber = FIRST_DATA_ROW + index;
    const result = schema.safeParse(toRecord(row, rowNumber));
    if (result.success) items.push(result.data);
    else
      invalid.push({
        rowNumber,
        message: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
      });
  });

  return { items, invalid };
}
