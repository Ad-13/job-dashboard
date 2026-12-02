import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { FIRST_DATA_ROW, SHEET_RANGES } from '@/shared/config/sheet';
import { appendLog, type Contact, ContactSchema, contactFromRow } from '../model/contact';

type RowRef = Pick<Contact, 'rowNumber' | 'company' | 'name'>;

export interface NewContact {
  company: string;
  role: string;
  name: string;
  position: string;
  profileUrl: string;
  email: string;
  foundVia: string;
}

/** One touch with a contact: what happened, and what to do next. */
export interface ContactTouch {
  date: string;
  text: string;
  status: string;
  /** yyyy-mm-dd, or '' for no further follow-up. */
  nextFollowUp: string;
}

export interface ContactRepository {
  list(): Promise<ParsedRows<Contact>>;
  create(contact: NewContact): Promise<void>;
  /** Appends a log line and sets status, last contact and next follow-up in one write (I..L). */
  logTouch(contact: RowRef, touch: ContactTouch): Promise<void>;
  updateStatus(contact: RowRef, status: string): Promise<void>;
}

export function createContactRepository(client: SheetClient): ContactRepository {
  // Like the other tabs, rows have no ids: company (B) + name (D) identify a row.
  // The check also returns the row, so the log is appended to what the sheet holds now.
  async function readRow({ rowNumber, company, name }: RowRef) {
    const [row] = await client.read(`Contacts!B${rowNumber}:L${rowNumber}`);
    if (row?.[0]?.trim() !== company || row[2]?.trim() !== name) throw new StaleRowError();
    return row;
  }

  return {
    async list() {
      const rows = await client.read(SHEET_RANGES.contacts);
      return parseRows(rows, contactFromRow, ContactSchema);
    },
    async create(input) {
      const rows = await client.read(`Contacts!B${FIRST_DATA_ROW}:D`);
      const rowNumber = FIRST_DATA_ROW + rows.length;
      await client.update(`Contacts!B${rowNumber}:L${rowNumber}`, [
        [
          input.company.trim(),
          input.role.trim(),
          input.name.trim(),
          input.position.trim(),
          input.profileUrl.trim(),
          input.email.trim(),
          input.foundVia,
          'To contact',
          '',
          '',
          '',
        ],
      ]);
    },
    async logTouch(contact, touch) {
      const row = await readRow(contact);
      const log = appendLog(row[10] ?? '', { date: touch.date, text: touch.text });
      await client.update(`Contacts!I${contact.rowNumber}:L${contact.rowNumber}`, [
        [touch.status, touch.date, touch.nextFollowUp, log],
      ]);
    },
    async updateStatus(contact, status) {
      await readRow(contact);
      await client.update(`Contacts!I${contact.rowNumber}`, [[status]]);
    },
  };
}
