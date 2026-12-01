/**
 * The skills (agents) behind the dashboard and how data flows between them.
 * Static on purpose: skills live in the Claude account, not in this repo,
 * so the page documents them rather than loading them.
 */
export type AgentKind = 'command' | 'helper' | 'data' | 'meta';

export interface Agent {
  id: string;
  name: string;
  kind: AgentKind;
  command?: string;
  summary: string;
  reads: string[];
  writes: string[];
}

export const AGENTS: Agent[] = [
  {
    id: 'job-digest',
    name: 'Job digest',
    kind: 'command',
    command: '/job-digest',
    summary:
      'Searches Indeed and company career pages, ranks new vacancies A/B/C, skips ones already seen.',
    reads: ['Indeed', 'Career pages', 'Tracker'],
    writes: ['Vacancies tab'],
  },
  {
    id: 'package',
    name: 'Application package',
    kind: 'command',
    command: '/job-application-package <link>',
    summary:
      'Main flow: fit report, tailored CV copy, cover letter in the posting language, form answers, checklist.',
    reads: ['Posting', 'Master CV'],
    writes: ['CV (Google Docs)', 'Cover letter (Google Docs)'],
  },
  {
    id: 'fit',
    name: 'Company fit report',
    kind: 'helper',
    summary:
      'Company facts, salary range for the profile, requirement-by-requirement fit and a verdict.',
    reads: ['Posting', 'Company sources'],
    writes: [],
  },
  {
    id: 'voice',
    name: 'Andrew voice',
    kind: 'helper',
    summary:
      'Writes and reviews every text sent to employers so it sounds like Andrew: plain, factual, no marketing.',
    reads: [],
    writes: [],
  },
  {
    id: 'tracker',
    name: 'Application tracker',
    kind: 'data',
    summary:
      'Adds sent applications to the tracker, updates status and next steps, lists follow-ups.',
    reads: ['Tracker'],
    writes: ['Applications tab'],
  },
  {
    id: 'interview',
    name: 'Interview prep',
    kind: 'command',
    command: '/interview-prep',
    summary:
      'Likely questions with answers in his voice, self-introduction, salary answer, questions to ask.',
    reads: ['Posting', 'Package'],
    writes: [],
  },
  {
    id: 'mail',
    name: 'Job mail',
    kind: 'command',
    command: '/job-mail',
    summary:
      'Reads Gmail for employer replies, explains each one and what to do, updates statuses after you confirm.',
    reads: ['Gmail', 'Tracker'],
    writes: ['Applications tab (after confirm)'],
  },
  {
    id: 'cleanup',
    name: 'Job cleanup',
    kind: 'command',
    command: '/job-cleanup',
    summary:
      'Checks postings are still open. Deletes dead or 21+ day old ones you did not apply to, flags applied ones Expired.',
    reads: ['Posting sources', 'Tracker'],
    writes: ['Vacancies tab'],
  },
  {
    id: 'decisions',
    name: 'Tech decisions + recheck',
    kind: 'meta',
    command: '/recheck',
    summary: 'Protocol for technical choices and for re-examining any decision Andrew doubts.',
    reads: [],
    writes: ['Skills', 'Project docs'],
  },
];

export type Side = 'top' | 'right' | 'bottom' | 'left';

/** Edges of the flow: who hands work to whom, and which sides of the boxes the line uses. */
export const FLOW: Array<{ from: string; to: string; label?: string; out?: Side; in?: Side }> = [
  { from: 'job-digest', to: 'dashboard', label: 'Vacancies tab' },
  { from: 'dashboard', to: 'package', label: 'Copy command' },
  { from: 'package', to: 'fit' },
  { from: 'package', to: 'voice' },
  { from: 'package', to: 'interview', label: 'when invited' },
  { from: 'package', to: 'tracker', label: 'after sending', out: 'bottom', in: 'top' },
  { from: 'tracker', to: 'dashboard', label: 'Applications tab', out: 'left', in: 'bottom' },
];

/** The everyday commands, in the order of a normal day. Typing "/job" in the chat lists them too. */
export const COMMANDS: Array<{ command: string; what: string }> = [
  { command: '/job-digest', what: 'Find new vacancies, rank A/B/C, save to the sheet' },
  { command: '/job-mail', what: 'Check Gmail for employer replies and what to do next' },
  { command: '/job-cleanup', what: 'Remove dead and old vacancies, flag applied ones Expired' },
  {
    command: '/job-application-package all',
    what: 'CV and cover letter for new A/B vacancies (up to 5)',
  },
  { command: '/job-application-package <link>', what: 'Full package for one posting' },
  { command: '/interview-prep', what: 'Questions, answers and a self-introduction before a call' },
  { command: '/recheck', what: 'Re-examine a decision or advice you doubt' },
];
