import type { BadgeTone, StatusOption } from '@/shared/ui';

export const CONTACT_STATUSES = [
  'To contact',
  'Messaged',
  'Replied',
  'No reply',
  'Closed',
] as const;

export function contactStatusTone(status: string): BadgeTone {
  if (status === 'Replied') return 'success';
  if (status === 'Messaged') return 'accent';
  if (status === 'To contact') return 'note';
  return 'neutral';
}

export const CONTACT_STATUS_OPTIONS: StatusOption[] = CONTACT_STATUSES.map((status) => ({
  value: status,
  label: status,
  tone: contactStatusTone(status),
}));

export const CONTACT_SOURCES = [
  'Posting',
  'Company site',
  'LinkedIn',
  'Referral',
  'Other',
] as const;

/** Days until the next follow-up after a message, when nothing else is set. */
export const FOLLOW_UP_AFTER_MESSAGE_DAYS = 7;
