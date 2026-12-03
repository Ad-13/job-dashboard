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
      { id: 'm1', from: 'them', text: 'Did you see that the position is not remote?' },
      {
        id: 'm2',
        from: 'me',
        text: 'No, I probably missed that, sorry.',
        better: 'Ja, das weiß ich. Ich bin bereit umzuziehen.',
      },
    ]),
  ],
  ['Salary question', '', 'Practice', '2026-11-30', 'Open', 'salary', '', '[]'],
];
