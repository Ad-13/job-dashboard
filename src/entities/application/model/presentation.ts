import type { BadgeTone } from '@/shared/ui';

/** Status values used in the tracker (its dropdown). Unknown values still render, as neutral. */
const STATUS_TONE: Record<string, BadgeTone> = {
  'to apply': 'neutral',
  applied: 'accent',
  'hr call': 'warning',
  'tech interview': 'warning',
  final: 'warning',
  offer: 'success',
  rejected: 'danger',
  'no answer': 'neutral',
  withdrawn: 'neutral',
};

export const applicationStatusTone = (status: string): BadgeTone =>
  STATUS_TONE[status.toLowerCase()] ?? 'neutral';

/** Statuses that mean the process is over. */
export const isClosed = (status: string) =>
  ['rejected', 'withdrawn', 'no answer'].includes(status.toLowerCase());

export const isInterview = (status: string) => /hr call|interview|final/i.test(status);
