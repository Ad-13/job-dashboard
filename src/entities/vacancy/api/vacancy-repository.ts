import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { type Vacancy, VacancySchema, type VacancyStatus, vacancyFromRow } from '../model/vacancy';

export interface VacancyRepository {
  list(): Promise<ParsedRows<Vacancy>>;
  updateStatus(vacancy: Pick<Vacancy, 'rowNumber' | 'link'>, status: VacancyStatus): Promise<void>;
}

/** Raised when the row no longer holds the vacancy we loaded (someone sorted or edited the sheet). */
export class StaleRowError extends Error {
  constructor() {
    super('The sheet changed since it was loaded. The list was refreshed, try again.');
    this.name = 'StaleRowError';
  }
}

export function createVacancyRepository(client: SheetClient): VacancyRepository {
  return {
    async list() {
      const rows = await client.read(SHEET_RANGES.vacancies);
      return parseRows(rows, vacancyFromRow, VacancySchema);
    },
    async updateStatus({ rowNumber, link }, status) {
      // Rows have no ids: check the row still holds this vacancy before writing into it,
      // otherwise a re-sorted sheet would get the status on the wrong vacancy.
      const [row] = await client.read(`Vacancies!H${rowNumber}`);
      if (row?.[0] !== link) throw new StaleRowError();
      await client.update(`Vacancies!N${rowNumber}`, [[status]]);
    },
  };
}
