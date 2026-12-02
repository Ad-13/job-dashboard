import type { SheetRow } from '@/shared/api/sheet-client';

/** Header row 2 of the Contacts tab (B..L). */
export const SAMPLE_CONTACT_HEADER: SheetRow = [
  'Company',
  'Role',
  'Name',
  'Position',
  'Profile (LinkedIn)',
  'Email',
  'Found via',
  'Status',
  'Last contact',
  'Next follow-up',
  'Log',
];

/** Invented sample person for development; the real tab starts empty. */
export const SAMPLE_CONTACT_ROWS: SheetRow[] = [
  [
    'Divio',
    'Senior Frontend Developer',
    'Alex Sample',
    'Talent Acquisition',
    'https://www.linkedin.com/in/example',
    '',
    'LinkedIn',
    'Messaged',
    '2026-12-01',
    '2026-12-08',
    '2026-12-01: Sent a short follow-up after applying',
  ],
];
