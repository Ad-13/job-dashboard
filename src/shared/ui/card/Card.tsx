import type { HTMLAttributes } from 'react';
import { cx } from '@/shared/lib/cx';
import styles from './Card.module.css';

interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Lifts and highlights on hover; use for items that open or act. */
  interactive?: boolean;
  as?: 'article' | 'section' | 'div' | 'li';
}

/** A separate object on the page (one vacancy, one application). */
export function Card({ interactive = false, as: Tag = 'article', className, ...props }: CardProps) {
  return (
    <Tag
      data-interactive={interactive || undefined}
      className={cx(styles.card, className)}
      {...props}
    />
  );
}

interface PanelProps extends HTMLAttributes<HTMLElement> {
  title: string;
}

/** A titled group of related information (follow-ups, funnel). */
export function Panel({ title, children, className, ...props }: PanelProps) {
  return (
    <section className={cx(styles.panel, className)} aria-label={title} {...props}>
      <h2 className={styles.panelTitle}>{title}</h2>
      {children}
    </section>
  );
}
