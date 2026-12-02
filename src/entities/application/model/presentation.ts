import type { BadgeTone, StatusOption } from '@/shared/ui';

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

/** The tracker's status dropdown, spelled exactly as in the sheet (these strings are written back). */
export const APPLICATION_STATUSES = [
  'To apply',
  'Applied',
  'HR call',
  'Tech interview',
  'Final',
  'Offer',
  'Rejected',
  'No answer',
  'Withdrawn',
] as const;

export const APPLICATION_STATUS_OPTIONS: StatusOption[] = APPLICATION_STATUSES.map((status) => ({
  value: status,
  label: status,
  tone: applicationStatusTone(status),
}));

/** The dropdown spelling of a status typed by hand ("applied" -> "Applied"); unknown text stays as is. */
export const canonicalApplicationStatus = (status: string): string =>
  APPLICATION_STATUSES.find((known) => known.toLowerCase() === status.trim().toLowerCase()) ??
  status;

/**
 * Why an application ended (column Q). A short fixed list, not free text, so Analytics can count them;
 * details go to Notes. "Role closed" is not a rejection: the employer stopped hiring (matchmatch case).
 */
export const APPLICATION_REASONS = [
  'Role closed',
  'Profile mismatch',
  'Level mismatch',
  'German required',
  'After interview',
  'No reason given',
] as const;

export const APPLICATION_REASON_OPTIONS: StatusOption[] = APPLICATION_REASONS.map((reason) => ({
  value: reason,
  label: reason,
  tone: 'neutral',
}));

/** How an application was sent (column R of the Applications tab). */
export const APPLICATION_CHANNELS = [
  'Company site',
  'Job board',
  'LinkedIn Easy Apply',
  'Recruiter',
  'Referral',
  'Email',
] as const;

export const APPLICATION_CHANNEL_OPTIONS: StatusOption[] = APPLICATION_CHANNELS.map((channel) => ({
  value: channel,
  label: channel,
  tone: 'neutral',
}));
