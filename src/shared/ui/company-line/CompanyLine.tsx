import { Building2 } from 'lucide-react';
import styles from './CompanyLine.module.css';

/** The company on its own line under the title (see `TitleLine`), same look in every list, drawer and page. */
export function CompanyLine({ company, size = 'md' }: { company: string; size?: 'md' | 'lg' }) {
  return (
    <span className={styles.company} data-size={size}>
      <Building2 size={size === 'lg' ? 16 : 14} aria-hidden />
      {company}
    </span>
  );
}
