import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { postedLabel } from '@/shared/lib/dates';
import { Badge, CompanyLine, Lamp, TitleLine } from '@/shared/ui';
import { isFoundToday } from '../model/freshness';
import { vacancyLinks } from '../model/links';
import { TIER } from '../model/presentation';
import type { Vacancy } from '../model/vacancy';
import { VacancyLinks } from './VacancyLinks';
import styles from './VacancyRow.module.css';

/** One vacancy as a list row. Actions come from the caller, so the row stays free of business logic. */
export function VacancyRow({
  vacancy,
  actions,
  status,
  documents,
  star,
}: {
  vacancy: Vacancy;
  /** The favourite toggle (a feature), shown before the title. */
  star?: ReactNode;
  actions?: ReactNode;
  /** The status control (a feature), passed in so the entity stays free of mutations. Shown after the title. */
  status?: ReactNode;
  /** The documents control (a feature), first in the actions so every row has it in the same place. */
  documents?: ReactNode;
}) {
  const tier = TIER[vacancy.tier];
  const fresh = isFoundToday(vacancy);
  const meta = [vacancy.location, vacancy.language, postedLabel(vacancy.posted)]
    .filter(Boolean)
    .join(' · ');

  return (
    // `data-fresh` draws an accent bar on the left: today's digest stands out from earlier ones.
    <li className={styles.row} data-fresh={fresh || undefined}>
      <Lamp state={tier.lamp} label={`Tier ${vacancy.tier}: ${tier.label}`} />
      <div className={styles.body}>
        <TitleLine status={status}>
          {star}
          <Link to={`/vacancies/${vacancy.id}`} className={styles.title}>
            {vacancy.title}
          </Link>
          {fresh && (
            <span className={styles.today} title={`Found by /job-digest today (${vacancy.found})`}>
              New today
            </span>
          )}
        </TitleLine>
        {/* Line 2: where the vacancy lives (posting, aggregator, source check). Line 3: the company. */}
        <div className={styles.links}>
          <VacancyLinks vacancy={vacancy} />
        </div>
        <div className={styles.company}>
          <CompanyLine company={vacancy.company} href={vacancyLinks(vacancy).company} />
        </div>
        <p className={styles.meta}>{meta}</p>
        {vacancy.flags.length > 0 && (
          <ul className={styles.tags} aria-label="Caveats">
            {vacancy.flags.map((flag) => (
              <li key={flag}>
                {/* Neutral on purpose: colour is reserved for the status pill, so it stands out. */}
                <Badge tone="note">{flag}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Badge tone={tier.tone}>{vacancy.tier}</Badge>
      <div className={styles.actions}>
        {documents}
        {actions}
      </div>
    </li>
  );
}

/** The list wrapper: hairline dividers between rows, no card per row. */
export function VacancyList({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}
