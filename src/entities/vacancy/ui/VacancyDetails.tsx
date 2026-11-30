import { relativeDay } from '@/shared/lib/dates';
import { Badge } from '@/shared/ui';
import type { Vacancy } from '../model/vacancy';
import styles from './VacancyDetails.module.css';

/**
 * Everything known about a vacancy, shared by the full page and the quick-view drawer
 * so both always show the same information.
 */
export function VacancyDetails({
  vacancy,
  descriptionOpen = false,
}: {
  vacancy: Vacancy;
  descriptionOpen?: boolean;
}) {
  const facts: Array<[string, string]> = [
    ['Company', vacancy.company],
    ['Mode / location', vacancy.location],
    ['Language', vacancy.language],
    ['Source', vacancy.source],
    ['Posted', vacancy.posted ? `${vacancy.posted} (${relativeDay(vacancy.posted)})` : 'Unknown'],
    ['Salary', vacancy.salary || 'Not stated'],
  ];

  return (
    <div className={styles.details}>
      <section aria-label="Why it fits">
        <h3 className={styles.label}>Why it fits</h3>
        <p>{vacancy.why || 'No note from the digest.'}</p>
        {vacancy.flags.length > 0 && (
          <ul className={styles.flags} aria-label="Caveats">
            {vacancy.flags.map((flag) => (
              <li key={flag}>
                <Badge tone="warning">{flag}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>

      <dl className={styles.facts}>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {/* Native <details>: collapsible, keyboard-accessible and searchable with Cmd+F, no JS state. */}
      <details className={styles.description} open={descriptionOpen}>
        <summary>Job description</summary>
        {vacancy.description ? (
          <div className={styles.text}>{vacancy.description}</div>
        ) : (
          <p className={styles.muted}>
            Not saved yet. New runs of /job-digest store the full text; for this one, open the
            posting.
          </p>
        )}
      </details>
    </div>
  );
}
