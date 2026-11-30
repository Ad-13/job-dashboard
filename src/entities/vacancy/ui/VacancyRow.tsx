import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { relativeDay } from '@/shared/lib/dates';
import { Badge, Card, Lamp } from '@/shared/ui';
import type { Vacancy, VacancyTier } from '../model/vacancy';
import styles from './VacancyRow.module.css';

const LAMP: Record<VacancyTier, { state: 'lit' | 'dim' | 'off'; label: string }> = {
  A: { state: 'lit', label: 'Tier A: apply today' },
  B: { state: 'dim', label: 'Tier B: good match with a caveat' },
  C: { state: 'off', label: 'Tier C: possible' },
};

/** One vacancy as a row. Actions come from the caller, so the row stays free of business logic. */
export function VacancyRow({ vacancy, actions }: { vacancy: Vacancy; actions?: ReactNode }) {
  const lamp = LAMP[vacancy.tier];
  const meta = [
    vacancy.location,
    vacancy.language,
    vacancy.posted && `posted ${relativeDay(vacancy.posted)}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card interactive className={styles.row}>
      <Lamp state={lamp.state} label={lamp.label} />
      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link to={`/vacancies/${vacancy.id}`}>
            {vacancy.company} · {vacancy.title}
          </Link>
        </h3>
        <p className={styles.meta}>{meta}</p>
        {vacancy.why && <p className={styles.why}>{vacancy.why}</p>}
        {vacancy.flags.length > 0 && (
          <ul className={styles.flags} aria-label="Caveats">
            {vacancy.flags.map((flag) => (
              <li key={flag}>
                <Badge tone="warning">{flag}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </Card>
  );
}
