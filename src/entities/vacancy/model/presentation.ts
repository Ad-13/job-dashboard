import type { BadgeTone } from '@/shared/ui';
import type { VacancyStatus, VacancyTier } from './vacancy';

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
  applied: { tone: 'success', label: 'Applied' },
  skipped: { tone: 'neutral', label: 'Skipped' },
};
