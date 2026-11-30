import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/shared/lib/cx';
import styles from './Card.module.css';

interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Highlights on hover; use for items that open or act. */
  interactive?: boolean;
  as?: 'article' | 'section' | 'div' | 'li';
}

/** A separate object on the page. */
export function Card({ interactive = false, as: Tag = 'article', className, ...props }: CardProps) {
  return (
    <Tag
      data-interactive={interactive || undefined}
      className={cx(styles.card, className)}
      {...props}
    />
  );
}

interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  /** Right side of the panel header: a count, a link, a filter. */
  actions?: ReactNode;
  /** No inner padding: for lists and tables that run edge to edge with their own dividers. */
  flush?: boolean;
}

/** A titled group of related information. */
export function Panel({
  title,
  actions,
  flush = false,
  children,
  className,
  ...props
}: PanelProps) {
  return (
    <section className={cx(styles.panel, className)} data-flush={flush || undefined} {...props}>
      <header className={styles.panelHeader}>
        <h2>{title}</h2>
        {actions}
      </header>
      <div className={styles.panelBody}>{children}</div>
    </section>
  );
}
