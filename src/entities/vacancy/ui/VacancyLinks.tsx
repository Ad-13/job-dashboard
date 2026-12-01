import { ExternalLink } from 'lucide-react';
import { hostOf, vacancyLinks } from '../model/links';
import type { Vacancy } from '../model/vacancy';
import styles from './VacancyLinks.module.css';

/**
 * "Posting" and "Found on <site>" next to the title, so the original pages are one click
 * from the list. The second link shows only when the vacancy was found on another site.
 */
export function VacancyLinks({ vacancy }: { vacancy: Vacancy }) {
  const { posting, foundAt } = vacancyLinks(vacancy);
  if (!posting && !foundAt) return null;

  return (
    <span className={styles.links}>
      {posting && (
        <a
          href={posting}
          target="_blank"
          rel="noreferrer noopener"
          className={styles.link}
          title={posting}
        >
          Posting
          <ExternalLink size={12} aria-hidden />
        </a>
      )}
      {foundAt && (
        <a
          href={foundAt}
          target="_blank"
          rel="noreferrer noopener"
          className={styles.link}
          title={foundAt}
        >
          Found on {hostOf(foundAt)}
          <ExternalLink size={12} aria-hidden />
        </a>
      )}
    </span>
  );
}
