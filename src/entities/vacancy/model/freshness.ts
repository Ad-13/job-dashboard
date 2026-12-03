import { isoDate } from '@/shared/lib/dates';
import type { Vacancy } from './vacancy';

/**
 * True when /job-digest saved the vacancy today (column B "Found"), by the user's local calendar.
 * Each digest appends to the same list, so this is what tells today's batch from yesterday's.
 */
export function isFoundToday(vacancy: Pick<Vacancy, 'found'>, now: Date = new Date()): boolean {
  return vacancy.found === isoDate(now);
}
