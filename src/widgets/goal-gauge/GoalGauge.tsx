import { type CSSProperties, useId } from 'react';
import { cx } from '@/shared/lib/cx';
import styles from './GoalGauge.module.css';

const R = 64;
const CIRCLE = 2 * Math.PI * R;
/** The dial is three quarters of a circle, open at the bottom, like a thermostat. */
const ARC = CIRCLE * 0.75;

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/**
 * Progress towards a goal as a 270° dial with the numbers in the middle.
 * With `days` (seven counts, Monday first) a small strip under the dial shows which days carried the week.
 */
export function GoalGauge({
  value,
  goal,
  label,
  days,
  todayIndex = -1,
}: {
  value: number;
  goal: number;
  label: string;
  days?: number[];
  todayIndex?: number;
}) {
  const gradientId = useId();
  const progress = Math.min(1, value / Math.max(1, goal));
  const left = Math.max(0, goal - value);

  const busiest = Math.max(1, ...(days ?? []));

  return (
    <div className={styles.wrap}>
      <figure className={styles.gauge}>
        <svg viewBox="0 0 160 160" role="img" aria-label={`${label}: ${value} of ${goal}`}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--gauge-from, var(--color-accent))" />
              <stop offset="100%" stopColor="var(--gauge-to, var(--color-accent))" />
            </linearGradient>
          </defs>
          {/* Rotated so the gap sits at the bottom: the arc starts at 135°. */}
          <g transform="rotate(135 80 80)" fill="none" strokeWidth="10" strokeLinecap="round">
            <circle
              cx="80"
              cy="80"
              r={R}
              stroke="var(--color-line-strong)"
              strokeDasharray={`${ARC} ${CIRCLE}`}
            />
            {progress > 0 && (
              <circle
                cx="80"
                cy="80"
                r={R}
                stroke={`url(#${gradientId})`}
                strokeDasharray={`${ARC * progress} ${CIRCLE}`}
                className={styles.value}
              />
            )}
          </g>
        </svg>
        <figcaption className={styles.center}>
          <strong>
            {value}
            <span className={styles.unit}>/{goal}</span>
          </strong>
          <span className={styles.label}>{label}</span>
          <small>{left === 0 ? 'Goal reached' : `${left} to go`}</small>
        </figcaption>
      </figure>
      {days && (
        <ol className={styles.week} aria-label="Applications per day this week">
          {days.map((count, i) => (
            <li
              key={DAYS[i]}
              className={cx(
                styles.day,
                i === todayIndex && styles.today,
                i > todayIndex && todayIndex >= 0 && styles.future,
              )}
              title={`${DAYS[i]}: ${count}`}
            >
              <span className={styles.count}>{count > 0 ? count : ''}</span>
              <span className={styles.track}>
                <span
                  className={styles.fill}
                  style={{ '--fill': `${(count / busiest) * 100}%` } as CSSProperties}
                />
              </span>
              <span className={styles.dayLabel}>{DAYS[i]}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
