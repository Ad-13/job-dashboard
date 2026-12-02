import { type Application, appliedDates, isClosed, isInterview } from '@/entities/application';
import type { Vacancy } from '@/entities/vacancy';

export interface Analytics {
  funnel: Array<{ stage: string; count: number }>;
  weekly: Array<{ week: string; found: number; applied: number }>;
  byTier: Array<{ tier: string; count: number }>;
  bySource: Array<{ source: string; count: number }>;
  /** Why ended applications ended (column Q); empty reasons count as "Not set". */
  byReason: Array<{ reason: string; count: number }>;
  replyRate: number | null;
}

/** Monday of the week as yyyy-mm-dd, in local time. */
export function weekStart(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** All analytics numbers in one pass over the two lists. Pure: tested without React. */
export function buildAnalytics(
  vacancies: Vacancy[],
  applications: Application[],
  weeks = 8,
): Analytics {
  const weekly = new Map<string, { found: number; applied: number }>();
  const bump = (iso: string, key: 'found' | 'applied') => {
    if (!iso) return;
    const week = weekStart(iso);
    const entry = weekly.get(week) ?? { found: 0, applied: 0 };
    entry[key] += 1;
    weekly.set(week, entry);
  };
  for (const v of vacancies) bump(v.found, 'found');
  const applied = appliedDates(applications, vacancies);
  for (const date of applied) bump(date, 'applied');

  const countBy = <T>(items: T[], key: (item: T) => string) => {
    const counts = new Map<string, number>();
    for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
    return counts;
  };

  const tiers = countBy(vacancies, (v) => v.tier);
  const sources = countBy(vacancies, (v) => v.source || 'Unknown');
  const answered = applications.filter(
    (a) => isInterview(a.status) || /offer|rejected/i.test(a.status),
  ).length;
  const decided = applications.filter((a) => a.status.toLowerCase() !== 'to apply').length;

  return {
    funnel: [
      { stage: 'Found', count: vacancies.length },
      { stage: 'Applying', count: vacancies.filter((v) => v.status === 'applying').length },
      { stage: 'Applied', count: applied.length },
      { stage: 'Interview', count: applications.filter((a) => isInterview(a.status)).length },
      { stage: 'Offer', count: applications.filter((a) => /offer/i.test(a.status)).length },
    ],
    weekly: [...weekly.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-weeks)
      .map(([week, counts]) => ({ week, ...counts })),
    byTier: ['A', 'B', 'C'].map((tier) => ({ tier, count: tiers.get(tier) ?? 0 })),
    bySource: [...sources.entries()]
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count),
    byReason: [
      ...countBy(
        applications.filter((a) => isClosed(a.status)),
        (a) => a.reason || 'Not set',
      ).entries(),
    ]
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count),
    replyRate: decided === 0 ? null : answered / decided,
  };
}

export const activeApplications = (applications: Application[]) =>
  applications.filter((a) => !isClosed(a.status));
