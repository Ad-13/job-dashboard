import { Building2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { postedLabel } from '@/shared/lib/dates';
import { Badge, Lamp } from '@/shared/ui';
import { TIER } from '../model/presentation';
import type { Vacancy } from '../model/vacancy';
import { DocsMenu } from './DocsMenu';
import styles from './VacancyRow.module.css';

/** One vacancy as a list row. Actions come from the caller, so the row stays free of business logic. */
export function VacancyRow({
  vacancy,
  actions,
  status,
}: {
  vacancy: Vacancy;
  actions?: ReactNode;
  /** The status control (a feature), passed in so the entity stays free of mutations. */
  status?: ReactNode;
}) {
  const tier = TIER[vacancy.tier];
  const meta = [vacancy.location, vacancy.language, postedLabel(vacancy.posted)]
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
          <span className={styles.company}>
            <Building2 size={14} aria-hidden />
            {vacancy.company}
          </span>
        </div>
        <p className={styles.meta}>{meta}</p>
        {(vacancy.flags.length > 0 || status !== undefined) && (
          <ul className={styles.tags} aria-label="Status and caveats">
            {status !== undefined && <li>{status}</li>}
            {vacancy.flags.map((flag) => (
              <li key={flag}>
                <Badge tone="warning">{flag}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Badge tone={tier.tone}>{vacancy.tier}</Badge>
      <div className={styles.actions}>
        {/* Always shown, so every row answers "where are my documents?" in the same place. */}
        <DocsMenu vacancy={vacancy} />
        {actions}
      </div>
    </li>
  );
}

/** The list wrapper: hairline dividers between rows, no card per row. */
export function VacancyList({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>;
}
