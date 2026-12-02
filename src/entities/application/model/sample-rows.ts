import type { SheetRow } from '@/shared/api/sheet-client';

/** Mirrors the real tracker row for Divio (30.11.2026) so development shows familiar data. */
export const SAMPLE_APPLICATION_ROWS: SheetRow[] = [
  [
    '2026-11-30',
    'Divio',
    'Senior Frontend Developer',
    'Remote (DE/CH/SE)',
    'Indeed email → Workable',
    '2026-11-25',
    'Workable',
    'CV',
    'Letter',
    'not set',
    'Applied',
    'Wait for reply',
    '2026-12-14',
    '',
    'PaaS company since 2006 (django CMS).',
  ],
];

/** Header row 2 of the Applications tab (B..R). */
export const SAMPLE_APPLICATION_HEADER: SheetRow = [
  'Date applied',
  'Company',
  'Role',
  'Location / Remote',
  'Source',
  'Posting date',
  'Link',
  'CV (Google Doc)',
  'Cover letter (Google Doc)',
  'Salary range',
  'Status',
  'Next step',
  'Next step date',
  'Contact',
  'Notes',
  'Reason',
  'Channel',
];
