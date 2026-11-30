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
    funnel: [
      { stage: 'Found', count: vacancies.length },
      { stage: 'Applied', count: applications.length },
      { stage: 'Interview', count: statusCount(/interview/i) },
      { stage: 'Offer', count: statusCount(/offer/i) },
    ],
  };
}
