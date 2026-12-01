import type { ReactNode } from 'react';
import styles from './TitleLine.module.css';

/**
 * First line of every vacancy/application header: the title, then its status pill.
 * The company goes on the next line (`CompanyLine`), so a long title never pushes
 * the company into an awkward half-wrap. Wraps only when the title itself is too long.
 */
export function TitleLine({
  children,
  status,
  after,
}: {
  children: ReactNode;
  status?: ReactNode;
  /** Extra items after the status, e.g. links to the original posting. */
  after?: ReactNode;
}) {
  return (
    <div className={styles.line}>
      {children}
      {status}
      {after}
    </div>
  );
}
