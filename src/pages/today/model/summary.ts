import type { Application } from '@/entities/application';
import type { Vacancy } from '@/entities/vacancy';
import { daysUntil } from '@/shared/lib/dates';

export interface FollowUp {
  application: Application;
  days: number;
}

export interface TodaySummary {
  toApply: Vacancy[];
  strongCount: number;
  followUps: FollowUp[];
  week: { found: number; applied: number };
  /** The 7 days before this week, for the change badges. */
  prevWeek: { found: number; applied: number };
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
    .sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || b.posted.localeCompare(a.posted));

  const followUps = applications
    .filter((a) => a.nextStepDate !== '')
    .map((application) => ({ application, days: daysUntil(application.nextStepDate, now) }))
    .sort((a, b) => a.days - b.days);

  const withinLastWeek = (iso: string) =>
    iso !== '' && daysUntil(iso, now) > -7 && daysUntil(iso, now) <= 0;
  const inPrevWeek = (iso: string) =>
    iso !== '' && daysUntil(iso, now) > -14 && daysUntil(iso, now) <= -7;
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
      found: vacancies.filter((v) => withinLastWeek(v.found)).length,
      applied: applications.filter((a) => withinLastWeek(a.dateApplied)).length,
    },
    prevWeek: {
      found: vacancies.filter((v) => inPrevWeek(v.found)).length,
      applied: applications.filter((a) => inPrevWeek(a.dateApplied)).length,
    },
    foundTrend,
    funnel: [
      { stage: 'Found', count: vacancies.length },
      { stage: 'Applied', count: applications.length },
      { stage: 'Interview', count: statusCount(/interview/i) },
      { stage: 'Offer', count: statusCount(/offer/i) },
    ],
  };
}
