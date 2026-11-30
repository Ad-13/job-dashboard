import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { type Vacancy, VacancySchema, vacancyFromRow } from '../model/vacancy';

export interface VacancyRepository {
  list(): Promise<ParsedRows<Vacancy>>;
}

export function createVacancyRepository(client: SheetClient): VacancyRepository {
  return {
    async list() {
      const rows = await client.read(SHEET_RANGES.vacancies);
      return parseRows(rows, vacancyFromRow, VacancySchema);
    },
  };
}
