import { type Application, appliedDates } from '@/entities/application';
import type { Vacancy } from '@/entities/vacancy';
import { daysUntil, startOfWeek } from '@/shared/lib/dates';

export interface FollowUp {
  application: Application;
  days: number;
}

export interface TodaySummary {
  toApply: Vacancy[];
  strongCount: number;
  followUps: FollowUp[];
  /** This calendar week, Monday to Sunday. Applied counts both tabs (see appliedDates). */
  week: { found: number; applied: number };
  /** The calendar week before, for the change badges. */
  prevWeek: { found: number; applied: number };
  /** Applications sent per day this week, Monday first: the strip under the weekly goal. */
  weekDays: number[];
  /** Vacancies found per day, oldest first, the last 14 days including today. */
  foundTrend: number[];
  funnel: Array<{ stage: string; count: number }>;
}

const TIER_ORDER = { A: 0, B: 1, C: 2 } as const;

/**
 * Everything the Today page shows, computed in one pass from the two lists.
 * Pure function: easy to test and independent of React.
 */
export function buildTodaySummary(
  vacancies: Vacancy[],
  applications: Application[],
  now = new Date(),
): TodaySummary {
  const toApply = vacancies
    .filter((v) => v.status === 'new' && v.tier !== 'C')
    .sort(
      (a, b) =>
        Number(b.starred ?? false) - Number(a.starred ?? false) ||
        TIER_ORDER[a.tier] - TIER_ORDER[b.tier] ||
        b.posted.localeCompare(a.posted),
    );

  const followUps = applications
    .filter((a) => a.nextStepDate !== '')
    .map((application) => ({ application, days: daysUntil(application.nextStepDate, now) }))
    .sort((a, b) => a.days - b.days);

  // Calendar weeks, so the goal resets on Monday instead of sliding with every new day.
  const monday = startOfWeek(now);
  const dayOfWeek = (iso: string) => daysUntil(iso, monday);
  const inWeek = (iso: string) => iso !== '' && dayOfWeek(iso) >= 0 && dayOfWeek(iso) <= 6;
  const inPrevWeek = (iso: string) => iso !== '' && dayOfWeek(iso) >= -7 && dayOfWeek(iso) <= -1;
  const applied = appliedDates(applications, vacancies);
  const weekDays = Array.from(
    { length: 7 },
    (_, day) => applied.filter((iso) => dayOfWeek(iso) === day).length,
  );
  const foundTrend = Array.from({ length: 14 }, (_, i) => {
    const offset = i - 13;
    return vacancies.filter((v) => v.found !== '' && daysUntil(v.found, now) === offset).length;
  });
  const statusCount = (pattern: RegExp) =>
    applications.filter((a) => pattern.test(a.status)).length;

  return {
    toApply,
    strongCount: toApply.filter((v) => v.tier === 'A').length,
    followUps,
    week: {
      found: vacancies.filter((v) => inWeek(v.found)).length,
      applied: weekDays.reduce((sum, n) => sum + n, 0),
    },
    prevWeek: {
      found: vacancies.filter((v) => inPrevWeek(v.found)).length,
      applied: applied.filter(inPrevWeek).length,
    },
    weekDays,
    foundTrend,
    funnel: [
      { stage: 'Found', count: vacancies.length },
      { stage: 'Applied', count: applied.length },
      { stage: 'Interview', count: statusCount(/interview/i) },
      { stage: 'Offer', count: statusCount(/offer/i) },
    ],
  };
}
