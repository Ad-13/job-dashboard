import type { DocumentText } from '@/shared/api/document-reader';

/** Documents behind the sample vacancy's links (`example-cv`, `example-letter`) for dev and tests. */
export const SAMPLE_DOCUMENTS: Record<string, DocumentText> = {
  'example-cv': {
    title: 'Sample_CV_Northwind',
    url: 'https://docs.google.com/document/d/example-cv/edit',
    markdown: [
      '**Andrew Krupin**',
      '',
      '# Senior Frontend Engineer | React | TypeScript',
      '',
      '## PROFESSIONAL SUMMARY',
      '',
      'Frontend Engineer with 6+ years of experience building React and TypeScript applications.',
      '',
      '## CORE SKILLS',
      '',
      'Frontend**:**  React, TypeScript, Next.js',
      '',
      '## WORK EXPERIENCE',
      '',
      '  - Shipped features end to end in a Next.js codebase',
      '  - Took part in a migration from AngularJS to React',
      '',
      'Portfolio: [github.com/ad-13](https://github.com/ad-13) · [unsafe](javascript:alert(1))',
    ].join('\n'),
  },
  'example-letter': {
    title: 'Sample_Letter_Northwind',
    url: 'https://docs.google.com/document/d/example-letter/edit',
    markdown: 'Dear Northwind team,\n\nI am applying for the Frontend Engineer role.',
  },
};
