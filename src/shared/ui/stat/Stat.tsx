import type { ReactNode } from 'react';
import styles from './Stat.module.css';

export function Stat({
  value,
  label,
  hint,
}: {
  value: number | string;
  label: string;
  hint?: ReactNode;
}) {
  return (
    <div className={styles.stat}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}

/** A row of key numbers in one bordered strip, separated by hairlines. */
export function StatStrip({ children }: { children: ReactNode }) {
  return <div className={styles.strip}>{children}</div>;
}
