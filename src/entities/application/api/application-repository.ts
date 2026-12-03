import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { FIRST_DATA_ROW, SHEET_RANGES } from '@/shared/config/sheet';
import { addDays, sheetDate } from '@/shared/lib/dates';
import { type Application, ApplicationSchema, applicationFromRow } from '../model/application';
import { isClosed } from '../model/presentation';
import { isSeparatorRow, separatorsBefore } from '../model/separators';

type RowRef = Pick<Application, 'rowNumber' | 'company' | 'role'> &
  Partial<Pick<Application, 'reason'>>;

/** Columns the dashboard writes in the Applications tab (B..R). */
const WRITABLE = { status: 'L', reason: 'Q', channel: 'R' } as const;

/** What a sent vacancy brings into the Applications tab. */
export interface NewApplication {
  dateApplied: string;
  company: string;
  role: string;
  location: string;
  source: string;
  postingDate: string;
  link: string;
  cvUrl: string;
  letterUrl: string;
  salary: string;
  /** The company website (vacancy column T). When known, the company name becomes a link to it. */
  companyUrl?: string;
  /** How it was sent (column R); empty when not known yet. */
  channel?: string;
}

/** Days until the first follow-up reminder of a new application (Next step date). */
const FOLLOW_UP_DAYS = 14;

/**
 * The company cell: a HYPERLINK to the company site when known (Ad, 03.12: every company in the
 * tracker should open its website), else plain text. Readers get the label back, so matching by
 * company name keeps working.
 */
export function companyCell(company: string, url?: string): string {
  if (!url || !/^https?:\/\//.test(url)) return company;
  const quote = (text: string) => text.replaceAll('"', '""');
  return `=HYPERLINK("${quote(url)}","${quote(company)}")`;
}

const sameKey = (company: string, role: string) =>
  `${company.trim().toLowerCase()}|${role.trim().toLowerCase()}`;

export interface ApplicationRepository {
  list(): Promise<ParsedRows<Application>>;
  updateStatus(application: RowRef, status: string): Promise<void>;
  updateReason(application: RowRef, reason: string): Promise<void>;
  updateChannel(application: RowRef, channel: string): Promise<void>;
  /**
   * Adds the application below the last row, unless the same company + role is already there.
   * Returns false when it was already tracked, so a second click on "applied" adds nothing.
   */
  create(application: NewApplication): Promise<boolean>;
}

export function createApplicationRepository(client: SheetClient): ApplicationRepository {
  // Rows have no ids, and old link columns hold HYPERLINK labels, not URLs:
  // company (C) + role (D) identify the row. Check them before every write.
  async function checkRow({ rowNumber, company, role }: RowRef) {
    const [row] = await client.read(`Applications!C${rowNumber}:D${rowNumber}`);
    if (row?.[0]?.trim() !== company || row[1]?.trim() !== role) throw new StaleRowError();
  }

  return {
    async list() {
      const rows = await client.read(SHEET_RANGES.applications);
      // Month and day separators become empty rows: skipped, while row numbers stay aligned.
      return parseRows(
        rows.map((row) => (isSeparatorRow(row) ? [] : row)),
        applicationFromRow,
        ApplicationSchema,
      );
    },
    async updateStatus(application, status) {
      await checkRow(application);
      await client.update(`Applications!${WRITABLE.status}${application.rowNumber}`, [[status]]);
      // A reason belongs to an ended process: moving back to an active status clears it.
      if (application.reason && !isClosed(status)) {
        await client.update(`Applications!${WRITABLE.reason}${application.rowNumber}`, [['']]);
      }
    },
    async updateReason(application, reason) {
      await checkRow(application);
      await client.update(`Applications!${WRITABLE.reason}${application.rowNumber}`, [[reason]]);
    },
    async updateChannel(application, channel) {
      await checkRow(application);
      await client.update(`Applications!${WRITABLE.channel}${application.rowNumber}`, [[channel]]);
    },
    async create(input) {
      // Read B..D fresh (not from the cache): the sheet may have changed since the list loaded.
      const rows = await client.read(`Applications!B${FIRST_DATA_ROW}:D`);
      const key = sameKey(input.company, input.role);
      if (rows.some(([, company = '', role = '']) => sameKey(company, role) === key)) return false;

      // A new day (and a new month) starts with its separator rows, like the rows above.
      const lastApplication = rows.filter((row) => !isSeparatorRow(row) && row[2]?.trim()).at(-1);
      const separators = separatorsBefore(input.dateApplied, sheetDate(lastApplication?.[0]));
      const rowNumber = FIRST_DATA_ROW + rows.length;
      const lastRow = rowNumber + separators.length;
      await client.update(`Applications!B${rowNumber}:R${lastRow}`, [
        ...separators,
        [
          input.dateApplied,
          companyCell(input.company, input.companyUrl),
          input.role,
          input.location,
          input.source,
          input.postingDate,
          input.link,
          input.cvUrl,
          input.letterUrl,
          input.salary,
          'Applied',
          'Wait for reply',
          addDays(input.dateApplied, FOLLOW_UP_DAYS),
          '',
          '',
          '',
          input.channel ?? '',
        ],
      ]);
      return true;
    },
  };
}
