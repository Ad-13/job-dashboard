import { Star } from 'lucide-react';
import type { Vacancy } from '@/entities/vacancy';
import styles from './StarToggle.module.css';
import { useToggleStar } from './useToggleStar';

/** A star before the title. Filled = favourite; the Vacancies page can sort favourites first. */
export function StarToggle({ vacancy }: { vacancy: Vacancy }) {
  const toggle = useToggleStar();
  const label = vacancy.starred ? 'Remove from favourites' : 'Add to favourites';

  return (
    <button
      type="button"
      className={styles.star}
      aria-pressed={vacancy.starred}
      aria-label={label}
      title={label}
      onClick={() => toggle.mutate({ vacancy, starred: !vacancy.starred })}
    >
      <Star size={16} fill={vacancy.starred ? 'currentColor' : 'none'} aria-hidden />
    </button>
  );
}
