import { z } from 'zod';
import type { SheetRow } from '@/shared/api/sheet-client';
import { sheetDate } from '@/shared/lib/dates';
import { stableId } from '@/shared/lib/stable-id';

/**
 * One entry of a conversation, in display order.
 * - `line`: something said. `them` is the other side (recruiter, interviewer), `me` is Andrew.
 * - `better`: how Andrew would answer next time; sits right after the line it improves.
 * - `note`: a remark, placed after the entry it is about.
 * `review` marks entries of the review layer (better answers, notes, rehearsed lines). The Dialog
 * view shows only real lines (`line` without `review`), so the original stays as it was said.
 */
export const DialogMessageSchema = z.object({
  id: z.string().min(1),
  from: z.enum(['them', 'me']),
  kind: z.enum(['line', 'better', 'note']),
  text: z.string(),
  review: z.boolean().optional(),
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

/**
 * Brings stored entries to the current shape. The first version kept the better answer and one
 * note as fields of a line (`{ text, better, note }`); those become their own entries right
 * after the line, so old rows keep working and are saved in the new shape on the next edit.
 */
export function normalizeMessages(raw: readonly unknown[]): unknown[] {
  return raw.flatMap((item) => {
    if (typeof item !== 'object' || item === null) return [item];
    const { better, note, kind, ...line } = item as Record<string, unknown>;
    const out: unknown[] = [{ ...line, kind: kind ?? 'line' }];
    const id = String(line.id ?? '');
    if (typeof better === 'string' && better) {
      out.push({ id: `${id}-better`, from: 'me', kind: 'better', text: better, review: true });
    }
    if (typeof note === 'string' && note) {
      out.push({ id: `${id}-note`, from: line.from, kind: 'note', text: note, review: true });
    }
    return out;
  });
}

/** Lines of the real conversation, without the review layer. */
export const originalLines = (messages: readonly DialogMessage[]) =>
  messages.filter((m) => m.kind === 'line' && !m.review);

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
    messages: ((raw) => (raw ? normalizeMessages(raw) : raw))(messagesFromCell(messages)),
  };
}

/** A short id for a new message, unique within its conversation. */
export const newMessageId = () =>
  `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
