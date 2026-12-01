/**
 * Where vacancies come from and how Claude reaches each source.
 * Static on purpose: connectors live in the Claude account, not in this app.
 */
export type Access = 'connector' | 'public-api' | 'single-page' | 'email-alert' | 'not-used';

export interface Source {
  name: string;
  access: Access;
  how: string;
  safe: string;
}

export const ACCESS_LABEL: Record<Access, string> = {
  connector: 'Connector',
  'public-api': 'Public API',
  'single-page': 'One page on request',
  'email-alert': 'Email alert',
  'not-used': 'Not scraped',
};

export const SOURCES: Source[] = [
  {
    name: 'Indeed',
    access: 'connector',
    how: 'Official Indeed connector: search_jobs, get_job_details.',
    safe: 'Authorised API access, no scraping. Main source of /job-digest.',
  },
  {
    name: 'Workable',
    access: 'public-api',
    how: 'Public job JSON per posting (apply.workable.com/api/v2/accounts/…).',
    safe: 'The same data the company publishes for applicants; read one posting at a time.',
  },
  {
    name: 'Greenhouse, Lever, Personio',
    access: 'public-api',
    how: 'Company job boards on these ATS, opened one posting at a time.',
    safe: 'Public pages meant for applicants; also used to check a posting is still open.',
  },
  {
    name: 'Company career pages',
    access: 'single-page',
    how: 'Found by web search, opened page by page.',
    safe: 'Normal reading of a public page, no bulk crawling.',
  },
  {
    name: 'Gmail',
    access: 'connector',
    how: 'Official Gmail connector, read-only by default: /job-mail.',
    safe: 'Never sends or deletes. Can also read job alerts from StepStone, LinkedIn, XING.',
  },
  {
    name: 'StepStone',
    access: 'email-alert',
    how: 'No API or connector. Set up a StepStone job alert to Gmail; Claude reads the alert emails.',
    safe: 'No login or scraping of the site, so no risk to the account. A link you send is opened as one page.',
  },
  {
    name: 'LinkedIn, XING',
    access: 'email-alert',
    how: 'Same as StepStone: job alert emails in Gmail, or a single link you send.',
    safe: 'Their terms forbid automated scraping; reading your own alert emails avoids it.',
  },
  {
    name: 'Google Sheets, Docs, Drive',
    access: 'connector',
    how: 'Tracker sheet, CV and cover letter copies.',
    safe: 'Only files this workflow made or the master CV it copies.',
  },
];
