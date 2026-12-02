import type { Vacancy } from '@/entities/vacancy';

export const VACANCY_SORTS = ['recommended', 'starred', 'found', 'posted', 'company'] as const;
export type VacancySort = (typeof VACANCY_SORTS)[number];

export const SORT_LABELS: Record<VacancySort, string> = {
  recommended: 'Recommended',
  starred: 'Starred first',
  found: 'Newest found',
  posted: 'Newest posted',
  company: 'Company A–Z',
};

const TIER_ORDER = { A: 0, B: 1, C: 2 } as const;

type Compare = (a: Vacancy, b: Vacancy) => number;

/** Tier A first, then the freshest posting: what to look at first. */
const recommended: Compare = (a, b) =>
  TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || b.posted.localeCompare(a.posted);

const COMPARE: Record<VacancySort, Compare> = {
  recommended,
  starred: (a, b) => Number(b.starred) - Number(a.starred) || recommended(a, b),
  found: (a, b) => b.found.localeCompare(a.found) || recommended(a, b),
  // Unknown posting dates ('') sort last.
  posted: (a, b) => (b.posted || '0000').localeCompare(a.posted || '0000') || recommended(a, b),
  company: (a, b) => a.company.localeCompare(b.company, 'en', { sensitivity: 'base' }),
};

/** Returns a sorted copy; the cached list stays untouched. */
export const sortVacancies = (items: readonly Vacancy[], sort: VacancySort) =>
  [...items].sort(COMPARE[sort]);
