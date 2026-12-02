import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { SHEET_RANGES } from '@/shared/config/sheet';
import { isoDate } from '@/shared/lib/dates';
import { type Vacancy, VacancySchema, type VacancyStatus, vacancyFromRow } from '../model/vacancy';

type RowRef = Pick<Vacancy, 'rowNumber' | 'link'> & Partial<Pick<Vacancy, 'appliedOn' | 'status'>>;

/** Columns the dashboard is allowed to write. */
const WRITABLE = { status: 'N', notes: 'R', appliedOn: 'V', starred: 'W' } as const;

export interface VacancyRepository {
  list(): Promise<ParsedRows<Vacancy>>;
  /** Writes the status; "applied" also stamps today's date in column V, any other status clears it. */
  updateStatus(vacancy: RowRef, status: VacancyStatus, today?: string): Promise<void>;
  updateNotes(vacancy: RowRef, notes: string): Promise<void>;
  updateStarred(vacancy: RowRef, starred: boolean): Promise<void>;
  /** Deletes the row from the sheet. Applied vacancies are refused: they feed the weekly goal and analytics. */
  remove(vacancy: RowRef): Promise<void>;
}

export class AppliedVacancyError extends Error {
  constructor() {
    super('Applied vacancies stay in the sheet: they count for the weekly goal and analytics.');
    this.name = 'AppliedVacancyError';
  }
}

export { StaleRowError };

export function createVacancyRepository(client: SheetClient): VacancyRepository {
  // Rows have no ids: check the row still holds this vacancy before writing into it,
  // otherwise a re-sorted sheet would get the value on the wrong vacancy.
  async function checkRow({ rowNumber, link }: RowRef) {
    const [row] = await client.read(`Vacancies!H${rowNumber}`);
    if (row?.[0] !== link) throw new StaleRowError();
  }

  async function writeCell(ref: RowRef, column: string, value: string) {
    await checkRow(ref);
    await client.update(`Vacancies!${column}${ref.rowNumber}`, [[value]]);
  }

  return {
    async list() {
      const rows = await client.read(SHEET_RANGES.vacancies);
      return parseRows(rows, vacancyFromRow, VacancySchema);
    },
    async updateStatus(vacancy, status, today = isoDate()) {
      await checkRow(vacancy);
      await client.update(`Vacancies!${WRITABLE.status}${vacancy.rowNumber}`, [[status]]);
      // The date is the weekly-goal input: keep the first stamp, clear it when the status moves away.
      const appliedOn = status === 'applied' ? vacancy.appliedOn || today : '';
      if (appliedOn !== (vacancy.appliedOn ?? '')) {
        await client.update(`Vacancies!${WRITABLE.appliedOn}${vacancy.rowNumber}`, [[appliedOn]]);
      }
    },
    updateNotes: (vacancy, notes) => writeCell(vacancy, WRITABLE.notes, notes),
    updateStarred: (vacancy, starred) => writeCell(vacancy, WRITABLE.starred, starred ? 'yes' : ''),
    async remove(vacancy) {
      if (vacancy.status === 'applied') throw new AppliedVacancyError();
      await checkRow(vacancy);
      await client.deleteRow('Vacancies', vacancy.rowNumber);
    },
  };
}
