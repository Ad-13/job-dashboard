import type { Application } from './application';

/**
 * The fields of a vacancy row this helper needs. Declared here instead of importing the
 * vacancy entity, because entities do not import each other.
 */
export interface AppliedVacancyLike {
  company: string;
  title: string;
  status: string;
  appliedOn: string;
  found: string;
}

const key = (company: string, role: string) => `${company}|${role}`.trim().toLowerCase();

/**
 * One date per sent application, from both tabs.
 * The Applications tab counts by "Date applied". A vacancy marked "applied" in the Vacancies tab
 * counts by "Applied on" (column V), or by "Found" for rows marked before that column existed.
 * A vacancy that also has an Applications row is counted once.
 */
export function appliedDates(
  applications: Array<Pick<Application, 'company' | 'role' | 'dateApplied'>>,
  vacancies: AppliedVacancyLike[],
): string[] {
  const tracked = new Set<string>();
  const dates: string[] = [];
  for (const a of applications) {
    if (!a.dateApplied) continue;
    tracked.add(key(a.company, a.role));
    dates.push(a.dateApplied);
  }
  for (const v of vacancies) {
    if (v.status !== 'applied' || tracked.has(key(v.company, v.title))) continue;
    const date = v.appliedOn || v.found;
    if (date) dates.push(date);
  }
  return dates;
}
