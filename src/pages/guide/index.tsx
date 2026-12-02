import {
  ArrowDown,
  BookOpen,
  Bot,
  Copy,
  ExternalLink,
  Info,
  LayoutDashboard,
  type LucideIcon,
  Sheet,
  Star,
  Trash2,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { VACANCY_STATUS_OPTIONS } from '@/entities/vacancy';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { cx } from '@/shared/lib/cx';
import { PageHeader, Panel, StatusPill } from '@/shared/ui';
import styles from './GuidePage.module.css';

/** `--i` orders a node in the travelling highlight; the CSS turns it into an animation delay. */
const step = (i: number) => ({ '--i': i }) as CSSProperties;

const PARTS: Array<{ icon: LucideIcon; title: string; role: string; items: string[] }> = [
  {
    icon: Bot,
    title: 'Chat with Claude',
    role: 'The engine',
    items: [
      '/job-digest finds vacancies',
      '/job-application-package writes CV + letter',
      '/job-mail reads employer replies',
      '/job-cleanup removes dead postings',
    ],
  },
  {
    icon: Sheet,
    title: 'Google Sheet',
    role: 'The memory',
    items: [
      'Vacancies: one row per posting',
      'Applications: one row per sent application',
      'Everything else reads from here',
    ],
  },
  {
    icon: LayoutDashboard,
    title: 'This dashboard',
    role: 'The window',
    items: [
      'Read postings, CVs and letters',
      'Star, skip, pause, delete',
      'Mark applied, track replies',
    ],
  },
];

function Flow({ label, back }: { label: string; back: string }) {
  return (
    <div className={styles.flow} aria-hidden>
      <span className={styles.flowLabel}>{label}</span>
      <span className={styles.wire}>
        <span className={styles.packet} />
        <span className={cx(styles.packet, styles.packetBack)} />
      </span>
      <span className={styles.flowLabel}>{back}</span>
    </div>
  );
}

function Node({
  i,
  children,
  tone = 'default',
  hint,
}: {
  i: number;
  children: ReactNode;
  tone?: 'default' | 'good' | 'bad' | 'quiet';
  hint?: string;
}) {
  return (
    <li className={styles.node} data-tone={tone} style={step(i)}>
      <span className={styles.nodeName}>{children}</span>
      {hint && <span className={styles.nodeHint}>{hint}</span>}
    </li>
  );
}

const LOOP: Array<{ where: string; what: string; command?: string }> = [
  {
    where: 'Chat',
    what: 'Find fresh vacancies. They land in Vacancies as New.',
    command: '/job-digest',
  },
  {
    where: 'Today / Vacancies',
    what: 'Read them. Star the best, Skip the wrong ones, Pause the unsure ones.',
  },
  {
    where: 'Chat',
    what: 'Copy the command from the row: fit report, CV and letter. Status becomes Applying.',
    command: '/job-application-package <link>',
  },
  {
    where: 'Employer site',
    what: 'Send it. Then set the status to Applied: the row appears in Applications.',
  },
  {
    where: 'Chat + Applications',
    what: 'Read replies. Set HR call, Interview, or Rejected with a reason. Today reminds you of next steps.',
    command: '/job-mail',
  },
];

const CONTROLS: Array<{ icon: ReactNode; name: string; text: string }> = [
  {
    icon: <Star size={18} fill="currentColor" aria-hidden />,
    name: 'Star',
    text: 'Favourite. Sort "Starred first" on Vacancies; starred go first on Today.',
  },
  {
    icon: <StatusPill value="applying" options={VACANCY_STATUS_OPTIONS} />,
    name: 'Status pill',
    text: 'Click to change the status. Applied adds the vacancy to Applications.',
  },
  {
    icon: <span className={styles.fakeButton}>Skip</span>,
    name: 'Skip',
    text: 'Soft bin: hidden from New, can be brought back from the Skipped filter.',
  },
  {
    icon: <Trash2 size={18} aria-hidden />,
    name: 'Delete',
    text: 'Removes the row from the sheet after a confirmation. Never offered for applied.',
  },
  {
    icon: <BookOpen size={18} aria-hidden />,
    name: 'Read CV / letter',
    text: 'Opens the document inside the dashboard; the arrow opens Google Docs.',
  },
  {
    icon: <Copy size={18} aria-hidden />,
    name: 'Copy command',
    text: 'Copies a ready chat command, for example the package command for this posting.',
  },
  {
    icon: <ExternalLink size={18} aria-hidden />,
    name: 'Posting / Found on',
    text: 'The employer posting and the page where the vacancy was found.',
  },
  {
    icon: <Info size={18} aria-hidden />,
    name: 'Source check',
    text: 'Shown when sources disagree, for example 404 on the employer site but fresh elsewhere.',
  },
];

/** How the app works, as schemes rather than text. Static content: no data, no loader. */
export function GuidePage() {
  return (
    <div className={styles.page}>
      <PageHeader
        title="How it works"
        lede="Three parts, one sheet in the middle. Everything you click here is written to the sheet."
      />

      <Panel title="1. Three parts">
        <div className={styles.parts}>
          {PARTS.map(({ icon: Icon, title, role, items }, index) => (
            <div key={title} className={styles.partGroup}>
              {index > 0 && (
                <Flow
                  label={index === 1 ? 'writes rows and docs' : 'reads everything'}
                  back={index === 1 ? 'you paste commands' : 'writes your clicks'}
                />
              )}
              <article className={styles.part} style={step(index)}>
                <span className={styles.partIcon}>
                  <Icon size={26} aria-hidden />
                </span>
                <h3>{title}</h3>
                <p className={styles.partRole}>{role}</p>
                <ul>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="2. Life of a vacancy">
        <div className={styles.lanes}>
          <section className={styles.lane}>
            <h3 className={styles.laneTitle}>Vacancies tab</h3>
            <ol className={styles.track}>
              <Node i={0} hint="found by /job-digest">
                New
              </Node>
              <Node i={1} hint="CV and letter ready">
                Applying
              </Node>
              <Node i={2} tone="good" hint="date saved, counts for the goal">
                Applied
              </Node>
            </ol>
            <ul className={styles.exits}>
              <li data-tone="quiet">
                <strong>Paused</strong> not now, not never
              </li>
              <li data-tone="quiet">
                <strong>Skipped</strong> soft bin, can come back
              </li>
              <li data-tone="bad">
                <strong>Deleted</strong> gone from the sheet
              </li>
            </ul>
          </section>

          <div className={styles.handoff} aria-hidden>
            <ArrowDown size={20} />
            <span>added automatically when you mark Applied</span>
          </div>

          <section className={styles.lane}>
            <h3 className={styles.laneTitle}>Applications tab</h3>
            <ol className={styles.track}>
              <Node i={3}>Applied</Node>
              <Node i={4} hint="follow-up in 14 days">
                HR call
              </Node>
              <Node i={5}>Tech interview</Node>
              <Node i={6}>Final</Node>
              <Node i={7} tone="good">
                Offer
              </Node>
            </ol>
            <ul className={styles.exits}>
              <li data-tone="bad">
                <strong>Rejected</strong> + reason
              </li>
              <li data-tone="quiet">
                <strong>No answer</strong> + reason
              </li>
              <li data-tone="quiet">
                <strong>Withdrawn</strong> + reason
              </li>
            </ul>
            <p className={styles.note}>
              Reasons (Role closed, Profile mismatch, Level mismatch, German required, After
              interview, No reason given) are counted in Analytics → Why it ended.
            </p>
          </section>
        </div>
      </Panel>

      <Panel title="3. Daily loop">
        <ol className={styles.loop}>
          {LOOP.map(({ where, what, command }, index) => (
            <li key={what} className={styles.loopStep} style={step(index)}>
              <span className={styles.loopNumber}>{index + 1}</span>
              <span className={styles.loopWhere}>{where}</span>
              <p>{what}</p>
              {command && !command.includes('<') && (
                <CopyCommandButton command={command} variant="secondary" />
              )}
              {command?.includes('<') && <code className={styles.code}>{command}</code>}
            </li>
          ))}
        </ol>
      </Panel>

      <Panel title="4. Buttons at a glance">
        <dl className={styles.controls}>
          {CONTROLS.map(({ icon, name, text }) => (
            <div key={name} className={styles.control}>
              <dt>
                <span className={styles.controlIcon}>{icon}</span>
                {name}
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
