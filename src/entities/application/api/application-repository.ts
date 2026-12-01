import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { type Application, ApplicationSchema, applicationFromRow } from '../model/application';

type RowRef = Pick<Application, 'rowNumber' | 'company' | 'role'>;

/** The only column the dashboard writes in the Applications tab (B..P): L = Status. */
const STATUS_COLUMN = 'L';

export interface ApplicationRepository {
  list(): Promise<ParsedRows<Application>>;
  updateStatus(application: RowRef, status: string): Promise<void>;
}

export function createApplicationRepository(client: SheetClient): ApplicationRepository {
  return {
    async list() {
      const rows = await client.read(SHEET_RANGES.applications);
      return parseRows(rows, applicationFromRow, ApplicationSchema);
    },
    async updateStatus({ rowNumber, company, role }, status) {
      // Rows have no ids, and the link columns hold HYPERLINK labels, not URLs:
      // company (C) + role (D) identify the row. Check them before writing.
      const [row] = await client.read(`Applications!C${rowNumber}:D${rowNumber}`);
      if (row?.[0]?.trim() !== company || row[1]?.trim() !== role) throw new StaleRowError();
      await client.update(`Applications!${STATUS_COLUMN}${rowNumber}`, [[status]]);
    },
  };
}
