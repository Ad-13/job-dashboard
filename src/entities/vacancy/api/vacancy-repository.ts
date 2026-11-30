import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { type Vacancy, VacancySchema, type VacancyStatus, vacancyFromRow } from '../model/vacancy';

type RowRef = Pick<Vacancy, 'rowNumber' | 'link'>;

/** Columns the dashboard is allowed to write. */
const WRITABLE = { status: 'N', notes: 'R' } as const;

export interface VacancyRepository {
  list(): Promise<ParsedRows<Vacancy>>;
  updateStatus(vacancy: RowRef, status: VacancyStatus): Promise<void>;
  updateNotes(vacancy: RowRef, notes: string): Promise<void>;
}

/** Raised when the row no longer holds the vacancy we loaded (someone sorted or edited the sheet). */
export class StaleRowError extends Error {
  constructor() {
    super('The sheet changed since it was loaded. The list was refreshed, try again.');
    this.name = 'StaleRowError';
  }
}

export function createVacancyRepository(client: SheetClient): VacancyRepository {
  // Rows have no ids: check the row still holds this vacancy before writing into it,
  // otherwise a re-sorted sheet would get the value on the wrong vacancy.
  async function writeCell({ rowNumber, link }: RowRef, column: string, value: string) {
    const [row] = await client.read(`Vacancies!H${rowNumber}`);
    if (row?.[0] !== link) throw new StaleRowError();
    await client.update(`Vacancies!${column}${rowNumber}`, [[value]]);
  }

  return {
    async list() {
      const rows = await client.read(SHEET_RANGES.vacancies);
      return parseRows(rows, vacancyFromRow, VacancySchema);
    },
    updateStatus: (vacancy, status) => writeCell(vacancy, WRITABLE.status, status),
    updateNotes: (vacancy, notes) => writeCell(vacancy, WRITABLE.notes, notes),
  };
}
