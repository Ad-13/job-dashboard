import { z } from 'zod';
import type { SheetRow } from '@/shared/api/sheet-client';
import { sheetDate } from '@/shared/lib/dates';
import { stableId } from '@/shared/lib/stable-id';

/**
 * One line of a conversation. `them` is the other side (recruiter, interviewer),
 * `me` is Andrew. `text` is what was really said and stays untouched in the review.
 * The review layer sits next to it: `better` is the answer he would give next time
 * (only on his own lines), `note` is a remark on any line ("he meant X", "say this slower").
 */
export const DialogMessageSchema = z.object({
  id: z.string().min(1),
  from: z.enum(['them', 'me']),
  text: z.string(),
  better: z.string().optional(),
  note: z.string().optional(),
});
export type DialogMessage = z.infer<typeof DialogMessageSchema>;

/**
 * A recorded or rehearsed conversation: one row of the "Dialogs" tab (columns B..I).
 * The messages live as JSON in one cell (I), so a whole conversation is read and written
 * in one request and the order of lines can never get mixed up between rows.
 */
export const DialogSchema = z.object({
  id: z.string(),
  rowNumber: z.number().int().positive(),
  title: z.string().trim().min(1),
  company: z.string().trim(),
  kind: z.string().trim(),
  date: z.union([z.iso.date(), z.literal('')]),
  outcome: z.string().trim(),
  tags: z.array(z.string()),
  notes: z.string(),
  messages: z.array(DialogMessageSchema),
});
export type Dialog = z.infer<typeof DialogSchema>;

/** The messages cell as an array; `null` when the cell holds something that is not our JSON. */
export function messagesFromCell(cell: string | undefined): unknown[] | null {
  if (!cell?.trim()) return [];
  try {
    const value: unknown = JSON.parse(cell);
    return Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

export const messagesToCell = (messages: readonly DialogMessage[]) => JSON.stringify(messages);

export const splitTags = (cell: string | undefined) =>
  (cell ?? '')
    .split(';')
    .map((tag) => tag.trim())
    .filter(Boolean);

export function dialogFromRow(row: SheetRow, rowNumber: number): unknown {
  const [title, company, kind, date, outcome, tags, notes, messages] = row;
  return {
    id: stableId(`dialog|${rowNumber}`),
    rowNumber,
    title,
    company: company ?? '',
    kind: kind ?? '',
    date: sheetDate(date),
    outcome: outcome || 'Open',
    tags: splitTags(tags),
    notes: notes ?? '',
    // An unreadable cell fails the schema, so the row shows up in "rows skipped" instead of losing lines.
    messages: messagesFromCell(messages),
  };
}

/** A short id for a new message, unique within its conversation. */
export const newMessageId = () =>
  `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
