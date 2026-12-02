import { z } from 'zod';
import type { SheetRow } from '@/shared/api/sheet-client';
import { sheetDate } from '@/shared/lib/dates';
import { stableId } from '@/shared/lib/stable-id';

const optionalDate = z.union([z.iso.date(), z.literal('')]);

/**
 * One person linked to an application: a row of the "Contacts" tab (columns B..L).
 * Company + role tie the contact to its application (the same key as vacancy → application).
 * The dashboard adds contacts and log entries; the find-contacts skill fills them from the chat.
 */
export const ContactSchema = z.object({
  id: z.string(),
  rowNumber: z.number().int().positive(),
  company: z.string().trim().min(1),
  role: z.string().trim(),
  name: z.string().trim().min(1),
  position: z.string().trim(),
  profileUrl: z.string().trim(),
  email: z.string().trim(),
  foundVia: z.string().trim(),
  status: z.string().trim(),
  lastContact: optionalDate,
  nextFollowUp: optionalDate,
  /** One line per touch, "yyyy-mm-dd: what happened", oldest first. */
  log: z.string(),
});

export type Contact = z.infer<typeof ContactSchema>;

export function contactFromRow(row: SheetRow, rowNumber: number): unknown {
  const [
    company,
    role,
    name,
    position,
    profileUrl,
    email,
    foundVia,
    status,
    lastContact,
    nextFollowUp,
    log,
  ] = row;
  return {
    id: stableId(`${company ?? ''}|${name ?? ''}|${rowNumber}`),
    rowNumber,
    company,
    role: role ?? '',
    name,
    position: position ?? '',
    profileUrl: profileUrl ?? '',
    email: email ?? '',
    foundVia: foundVia ?? '',
    status: status || 'To contact',
    lastContact: sheetDate(lastContact),
    nextFollowUp: sheetDate(nextFollowUp),
    log: log ?? '',
  };
}

export interface LogEntry {
  date: string;
  text: string;
}

/** The log cell as entries, newest first. Lines without a date keep an empty date. */
export function parseLog(log: string): LogEntry[] {
  return log
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = /^(\d{4}-\d{2}-\d{2})\s*[:·-]\s*(.*)$/.exec(line);
      return match ? { date: match[1] ?? '', text: match[2] ?? '' } : { date: '', text: line };
    })
    .reverse();
}

/** The log cell with one more line at the end. */
export function appendLog(log: string, entry: LogEntry): string {
  const line = `${entry.date}: ${entry.text.replace(/\s*\n\s*/g, ' ').trim()}`;
  return log.trim() ? `${log.trimEnd()}\n${line}` : line;
}

const key = (company: string, role: string) =>
  `${company.trim().toLowerCase()}|${role.trim().toLowerCase()}`;

/**
 * Contacts of one application: same company, and the same role or no role
 * (a recruiter found for the company in general counts for every role there).
 */
export function contactsFor(
  contacts: readonly Contact[],
  application: { company: string; role: string },
): Contact[] {
  const company = application.company.trim().toLowerCase();
  const exact = key(application.company, application.role);
  return contacts.filter(
    (c) =>
      c.company.trim().toLowerCase() === company &&
      (c.role.trim() === '' || key(c.company, c.role) === exact),
  );
}
