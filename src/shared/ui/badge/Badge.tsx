import type { ReactNode } from 'react';
import styles from './Badge.module.css';

/**
 * `note` is for informational tags (vacancy flags): no hue, so colour stays reserved for status,
 * but a text-tinted fill and an outline keep it visible on every skin and theme.
 */
export type BadgeTone = 'neutral' | 'note' | 'accent' | 'success' | 'warning' | 'danger';

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {children}
    </span>
  );
}
