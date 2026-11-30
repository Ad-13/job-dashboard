import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { type Application, ApplicationSchema, applicationFromRow } from '../model/application';

export interface ApplicationRepository {
  list(): Promise<ParsedRows<Application>>;
}

export function createApplicationRepository(client: SheetClient): ApplicationRepository {
  return {
    async list() {
      const rows = await client.read(SHEET_RANGES.applications);
      return parseRows(rows, applicationFromRow, ApplicationSchema);
    },
  };
}
