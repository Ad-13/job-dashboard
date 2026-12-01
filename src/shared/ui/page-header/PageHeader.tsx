import type { ReactNode } from 'react';
import { TitleLine } from '../title-line/TitleLine';
import styles from './PageHeader.module.css';

export function PageHeader({
  title,
  lede,
  aside,
  status,
}: {
  title: string;
  /** A status pill shown right after the title (vacancy and application pages). */
  status?: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className={styles.header}>
      <div>
        <TitleLine status={status}>
          <h1>{title}</h1>
        </TitleLine>
        {lede && <p className={styles.lede}>{lede}</p>}
      </div>
      {aside}
    </header>
  );
}
