import type { SheetRow } from '@/shared/api/sheet-client';

/**
 * The Applications tab groups rows by month and by day with separator rows (Ad, 03.12):
 *
 *   B "December 2026"   C "20 applications"              ← month row
 *   B "2026-12-02"      C "Wednesday · 18 applications"  ← day row (B is text, not a date)
 *   B 2026-12-02        C Company   D Role …             ← an application
 *
 * A separator never has a role (D), every application does. That is the one rule all readers
 * use: this app, the chat skills and the Jobcenter report (which filters on D).
 * The counts in C are COUNTIFS formulas, so they stay right when rows change status.
 */
export const isSeparatorRow = (row: SheetRow) =>
  (row[2] ?? '').trim() === '' && (row[0] ?? '').trim() !== '';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Cells B..R of a row: the label and count, then empty cells so the row width matches. */
const pad = (cells: string[]) => [...cells, ...Array<string>(17 - cells.length).fill('')];

function parts(isoDay: string) {
  const [y, m, d] = isoDay.split('-').map(Number) as [number, number, number];
  return { y, m, d };
}

const countLabel = (count: string) => `LET(n,${count},n&IF(n=1," application"," applications"))`;

export function monthSeparator(isoDay: string): string[] {
  const { y, m } = parts(isoDay);
  const count = `COUNTIFS($B$3:$B,">="&DATE(${y},${m},1),$B$3:$B,"<"&DATE(${y},${m + 1},1),$D$3:$D,"<>")`;
  // Sheets would read "December 2026" as a date; the apostrophe keeps it text.
  return pad([`'${MONTHS[m - 1]} ${y}`, `=${countLabel(count)}`]);
}

export function daySeparator(isoDay: string): string[] {
  const { y, m, d } = parts(isoDay);
  const date = `DATE(${y},${m},${d})`;
  const count = `COUNTIFS($B$3:$B,${date},$D$3:$D,"<>")`;
  // The leading apostrophe keeps the day label as text, so it is never read as an application date.
  return pad([`'${isoDay}`, `=TEXT(${date},"dddd")&" · "&${countLabel(count)}`]);
}

/**
 * Separator rows needed before a new application dated `isoDay`, given the date of the last
 * application in the tab (rows are kept in date order).
 */
export function separatorsBefore(isoDay: string, lastIsoDay: string | undefined): string[][] {
  if (lastIsoDay === isoDay) return [];
  const rows: string[][] = [];
  if (lastIsoDay?.slice(0, 7) !== isoDay.slice(0, 7)) rows.push(monthSeparator(isoDay));
  rows.push(daySeparator(isoDay));
  return rows;
}
