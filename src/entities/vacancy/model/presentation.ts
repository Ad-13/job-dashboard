import type { BadgeTone, StatusOption } from '@/shared/ui';
import { VACANCY_STATUSES, type VacancyStatus, type VacancyTier } from './vacancy';

export const TIER: Record<
  VacancyTier,
  { lamp: 'lit' | 'dim' | 'off'; tone: BadgeTone; label: string }
> = {
  A: { lamp: 'lit', tone: 'success', label: 'Apply today' },
  B: { lamp: 'dim', tone: 'accent', label: 'Good, one caveat' },
  C: { lamp: 'off', tone: 'neutral', label: 'Possible' },
};

export const STATUS: Record<VacancyStatus, { tone: BadgeTone; label: string }> = {
  new: { tone: 'accent', label: 'New' },
  applying: { tone: 'warning', label: 'Applying' },
  paused: { tone: 'note', label: 'Paused' },
  applied: { tone: 'success', label: 'Applied' },
  skipped: { tone: 'neutral', label: 'Skipped' },
};

/** Options for the shared status pill, in the order of the sheet's workflow. */
export const VACANCY_STATUS_OPTIONS: StatusOption<VacancyStatus>[] = VACANCY_STATUSES.map(
  (status) => ({ value: status, ...STATUS[status] }),
);
