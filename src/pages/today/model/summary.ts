import {
  type Application,
  appliedDates,
  findApplicationFor,
  isClosed,
} from '@/entities/application';
import { type Contact, contactsFor } from '@/entities/contact';
import type { Vacancy } from '@/entities/vacancy';
import { addDays, daysUntil, isoDate, startOfWeek } from '@/shared/lib/dates';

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
  /** Applications sent today (both tabs). */
  appliedToday: number;
  /** Working days in a row, up to today, with at least `dailyGoal` applications. */
  streak: number;
  /** Contacts whose next follow-up is today or overdue. */
  contactsDue: Array<{ contact: Contact; days: number }>;
  /** Running applications worth a personal contact that have none yet. */
  needContact: Array<{ application: Application; reason: 'starred' | 'tier A' }>;
}

const isWeekend = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  const day = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1).getDay();
  return day === 0 || day === 6;
};

/**
 * Working days in a row that reached the goal. Today counts once it is reached;
 * a today still in progress does not break the streak. Weekends are skipped either way.
 */
export function goalStreak(
  applied: readonly string[],
  dailyGoal: number,
  now = new Date(),
): number {
  const perDay = new Map<string, number>();
  for (const iso of applied) perDay.set(iso, (perDay.get(iso) ?? 0) + 1);
  const today = isoDate(now);
  let day = (perDay.get(today) ?? 0) >= dailyGoal ? today : addDays(today, -1);
  let streak = 0;
  for (let guard = 0; guard < 366; guard++) {
    if (!isWeekend(day)) {
      if ((perDay.get(day) ?? 0) < dailyGoal) break;
      streak += 1;
    }
    day = addDays(day, -1);
  }
  return streak;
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
  contacts: Contact[] = [],
  dailyGoal = 5,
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

  const today = isoDate(now);
  const contactsDue = contacts
    .filter((c) => c.nextFollowUp !== '' && c.status !== 'Closed')
    .map((contact) => ({ contact, days: daysUntil(contact.nextFollowUp, now) }))
    .filter((c) => c.days <= 0)
    .sort((a, b) => a.days - b.days);

  // Starred or tier A vacancies that were sent, still running, and nobody to write to yet.
  const needContact: TodaySummary['needContact'] = [];
  for (const vacancy of vacancies) {
    if (vacancy.status !== 'applied' || !(vacancy.starred || vacancy.tier === 'A')) continue;
    const application = findApplicationFor(applications, vacancy);
    if (!application || isClosed(application.status) || application.contact !== '') continue;
    if (contactsFor(contacts, application).length > 0) continue;
    needContact.push({ application, reason: vacancy.starred ? 'starred' : 'tier A' });
  }

  return {
    appliedToday: applied.filter((iso) => iso === today).length,
    streak: goalStreak(applied, dailyGoal, now),
    contactsDue,
    needContact,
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
