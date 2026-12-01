import { Building2, ExternalLink } from 'lucide-react';
import styles from './CompanyLine.module.css';

/**
 * The company on its own line under the title (see `TitleLine`), same look in every list, drawer and page.
 * With `href` (an https company website) the name becomes a link that opens in a new tab.
 */
export function CompanyLine({
  company,
  href,
  size = 'md',
}: {
  company: string;
  href?: string | null;
  size?: 'md' | 'lg';
}) {
  const icon = <Building2 size={size === 'lg' ? 16 : 14} aria-hidden />;
  if (href?.startsWith('https://')) {
    return (
      <a
        className={styles.company}
        data-size={size}
        data-link=""
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        title={`${company} website`}
      >
        {icon}
        {company}
        <ExternalLink size={12} aria-hidden className={styles.external} />
      </a>
    );
  }
  return (
    <span className={styles.company} data-size={size}>
      {icon}
      {company}
    </span>
  );
}
