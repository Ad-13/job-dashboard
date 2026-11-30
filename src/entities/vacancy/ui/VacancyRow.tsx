import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { relativeDay } from '@/shared/lib/dates';
import { Badge, Lamp } from '@/shared/ui';
import { STATUS, TIER } from '../model/presentation';
import type { Vacancy } from '../model/vacancy';
import { hasDocuments } from './VacancyDocuments';
import styles from './VacancyRow.module.css';

/** One vacancy as a list row. Actions come from the caller, so the row stays free of business logic. */
export function VacancyRow({
  vacancy,
  actions,
  showStatus = false,
}: {
  vacancy: Vacancy;
  actions?: ReactNode;
  showStatus?: boolean;
}) {
  const tier = TIER[vacancy.tier];
  const meta = [vacancy.location, vacancy.language, vacancy.posted && relativeDay(vacancy.posted)]
    .filter(Boolean)
    .join(' · ');

  return (
    <li className={styles.row}>
      <Lamp state={tier.lamp} label={`Tier ${vacancy.tier}: ${tier.label}`} />
      <div className={styles.body}>
        <div className={styles.titleLine}>
          <Link to={`/vacancies/${vacancy.id}`} className={styles.title}>
            {vacancy.title}
          </Link>
          <span className={styles.company}>{vacancy.company}</span>
        </div>
        <p className={styles.meta}>{meta}</p>
        {(vacancy.flags.length > 0 || showStatus || hasDocuments(vacancy)) && (
          <ul className={styles.tags} aria-label="Status and caveats">
            {showStatus && (
              <li>
                <Badge tone={STATUS[vacancy.status].tone}>{STATUS[vacancy.status].label}</Badge>
              </li>
            )}
            {hasDocuments(vacancy) && (
              <li>
                <Badge tone="accent">
                  {vacancy.status === 'applied' ? 'Docs sent' : 'Docs ready'}
                </Badge>
              </li>
            )}
            {vacancy.flags.map((flag) => (
              <li key={flag}>
                <Badge tone="warning">{flag}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Badge tone={tier.tone}>{vacancy.tier}</Badge>
      {actions && <div className={styles.actions}>{actions}</div>}
    </li>
  );
}

/** The list wrapper: hairline dividers between rows, no card per row. */
export function VacancyList({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}
