import type { BadgeTone } from '@/shared/ui';

/** What kind of conversation it was. `Practice` marks an imagined one (rehearsal). */
export const DIALOG_KINDS = ['Phone screen', 'HR interview', 'Tech interview', 'Practice'] as const;

export const DIALOG_OUTCOMES = ['Open', 'Went well', 'Mixed', 'Went badly'] as const;

export function outcomeTone(outcome: string): BadgeTone {
  if (outcome === 'Went well') return 'success';
  if (outcome === 'Went badly') return 'danger';
  if (outcome === 'Mixed') return 'warning';
  return 'neutral';
}

export const isPractice = (dialog: { kind: string }) => dialog.kind === 'Practice';
