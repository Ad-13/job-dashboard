const DAY_MS = 86_400_000;

/** Whole days from `from` to an ISO date (yyyy-mm-dd), in local time. Negative = in the past. */
export function daysUntil(isoDate: string, from: Date = new Date()): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1);
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((target.getTime() - start.getTime()) / DAY_MS);
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "today", "tomorrow", "in 14 days", "3 days ago". */
export function relativeDay(isoDate: string, from?: Date): string {
  return relative.format(daysUntil(isoDate, from), 'day');
}

export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long' }).format(date);
}

/** "yesterday (2026-11-30)", or "date unknown" when the posting date is missing. */
export function postedLabel(isoDate: string, from?: Date): string {
  return isoDate ? `${relativeDay(isoDate, from)} (${isoDate})` : 'date unknown';
}

const pad = (n: number) => String(n).padStart(2, '0');

/** A local date as yyyy-mm-dd (not UTC: "today" must match the user's calendar). */
export function isoDate(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Monday of the week that contains `date`, at local midnight. */
/**
 * A date cell as the dashboard expects it (yyyy-mm-dd). When a date cell has no date format,
 * the Sheets connector returns the serial number (46356 = 2026-11-30); convert it instead of
 * rejecting the row. Anything else is returned as is.
 */
export function sheetDate(value: string | undefined): string {
  const raw = (value ?? '').trim();
  if (!/^\d{5}$/.test(raw)) return raw;
  return new Date(Date.UTC(1899, 11, 30) + Number(raw) * 86_400_000).toISOString().slice(0, 10);
}

/** The ISO date `days` after `iso` (local time). */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDate(new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + days));
}

export function startOfWeek(date: Date = new Date()): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}
