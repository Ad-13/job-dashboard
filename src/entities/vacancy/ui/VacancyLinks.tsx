import { Tooltip } from '@base-ui/react/tooltip';
import { ExternalLink, Info } from 'lucide-react';
import { hostOf, vacancyLinks } from '../model/links';
import type { Vacancy } from '../model/vacancy';
import styles from './VacancyLinks.module.css';

/**
 * The line under the title: "Posting", "Found on <site>" and, when the sources disagree
 * (column U, e.g. 404 at the employer but "2 days ago" on an aggregator), an "i" with the explanation.
 */
export function VacancyLinks({ vacancy }: { vacancy: Vacancy }) {
  const { posting, foundAt } = vacancyLinks(vacancy);
  const note = vacancy.sourceNote;
  if (!posting && !foundAt && !note) return null;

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
      {note && (
        <Tooltip.Root>
          {/* A button, so the note is reachable with the keyboard and announced on focus. */}
          <Tooltip.Trigger className={styles.info} aria-label={`Source check: ${note}`} delay={150}>
            <Info size={14} aria-hidden />
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner sideOffset={6} className={styles.positioner}>
              <Tooltip.Popup className={styles.popup}>{note}</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      )}
    </span>
  );
}
