import type { SheetRow } from '@/shared/api/sheet-client';

export const SAMPLE_DIALOG_HEADER: SheetRow = [
  'Title',
  'Company',
  'Kind',
  'Date',
  'Outcome',
  'Tags',
  'Notes',
  'Messages (JSON, written by the dashboard)',
];

export const SAMPLE_DIALOG_ROWS: SheetRow[] = [
  [
    'First phone call',
    'Northwind',
    'Phone screen',
    '2026-11-28',
    'Went badly',
    'relocation; German',
    'The call came without notice.',
    JSON.stringify([
      {
        id: 'm1',
        from: 'them',
        kind: 'line',
        text: 'Did you see that the position is not remote?',
      },
      { id: 'm2', from: 'me', kind: 'line', text: 'No, I probably missed that, sorry.' },
      {
        id: 'm3',
        from: 'me',
        kind: 'better',
        text: 'Ja, das weiß ich. Ich bin bereit umzuziehen.',
        review: true,
      },
      {
        id: 'm4',
        from: 'me',
        kind: 'note',
        text: 'He asks this to check that I **read the posting**.',
        review: true,
      },
    ]),
  ],
  ['Salary question', '', 'Practice', '2026-11-30', 'Open', 'salary', '', '[]'],
];
