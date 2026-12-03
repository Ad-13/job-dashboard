import { type ParsedRows, parseRows } from '@/shared/api/parse-rows';
import type { SheetClient } from '@/shared/api/sheet-client';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { FIRST_DATA_ROW, PREP_RANGES } from '@/shared/config/sheet';
import {
  type Dialog,
  type DialogMessage,
  DialogSchema,
  dialogFromRow,
  messagesToCell,
} from '../model/dialog';

type RowRef = Pick<Dialog, 'rowNumber' | 'title' | 'date'>;

export interface NewDialog {
  title: string;
  company: string;
  kind: string;
  date: string;
  outcome: string;
}

/** The editable header fields of a conversation (columns B..H). */
export type DialogMeta = NewDialog & { tags: string[]; notes: string };

export interface DialogRepository {
  list(): Promise<ParsedRows<Dialog>>;
  /** Appends a conversation and returns its row number, so the page can open it right away. */
  create(dialog: NewDialog): Promise<number>;
  saveMessages(dialog: RowRef, messages: readonly DialogMessage[]): Promise<void>;
  updateMeta(dialog: RowRef, meta: DialogMeta): Promise<void>;
}

export function createDialogRepository(client: SheetClient): DialogRepository {
  // Rows have no ids, like the other tabs: title (B) + date (E) identify a row before a write.
  async function checkRow({ rowNumber, title, date }: RowRef) {
    const [row] = await client.read(`Dialogs!B${rowNumber}:E${rowNumber}`);
    const sameDate = (row?.[3] ?? '').trim() === date || date === '';
    if (row?.[0]?.trim() !== title || !sameDate) throw new StaleRowError();
  }

  return {
    async list() {
      const rows = await client.read(PREP_RANGES.dialogs);
      return parseRows(rows, dialogFromRow, DialogSchema);
    },
    async create(input) {
      const rows = await client.read(`Dialogs!B${FIRST_DATA_ROW}:B`);
      const rowNumber = FIRST_DATA_ROW + rows.length;
      await client.update(`Dialogs!B${rowNumber}:I${rowNumber}`, [
        [
          input.title.trim(),
          input.company.trim(),
          input.kind,
          input.date,
          input.outcome,
          '',
          '',
          '[]',
        ],
      ]);
      return rowNumber;
    },
    async saveMessages(dialog, messages) {
      await checkRow(dialog);
      await client.update(`Dialogs!I${dialog.rowNumber}`, [[messagesToCell(messages)]]);
    },
    async updateMeta(dialog, meta) {
      await checkRow(dialog);
      await client.update(`Dialogs!B${dialog.rowNumber}:H${dialog.rowNumber}`, [
        [
          meta.title.trim(),
          meta.company.trim(),
          meta.kind,
          meta.date,
          meta.outcome,
          meta.tags.join('; '),
          meta.notes,
        ],
      ]);
    },
  };
}
