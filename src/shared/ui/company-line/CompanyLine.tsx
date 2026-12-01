import { Building2 } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './CompanyLine.module.css';

/**
 * "Company [status]": the company with its status right after it.
 * Every list row, drawer and page puts the status here, so it sits next to the
 * title and company instead of among the caveat badges.
 */
export function CompanyLine({
  company,
  status,
  size = 'md',
}: {
  company: string;
  status?: ReactNode;
  size?: 'md' | 'lg';
}) {
  return (
    <span className={styles.line} data-size={size}>
      <span className={styles.company}>
        <Building2 size={size === 'lg' ? 16 : 14} aria-hidden />
        {company}
      </span>
      {status}
    </span>
  );
}
