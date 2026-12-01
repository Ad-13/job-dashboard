import { useId } from 'react';
import styles from './GoalGauge.module.css';

const R = 64;
const CIRCLE = 2 * Math.PI * R;
/** The dial is three quarters of a circle, open at the bottom, like a thermostat. */
const ARC = CIRCLE * 0.75;

/** Progress towards a goal as a 270° dial with the numbers in the middle. */
export function GoalGauge({ value, goal, label }: { value: number; goal: number; label: string }) {
  const gradientId = useId();
  const progress = Math.min(1, value / Math.max(1, goal));
  const left = Math.max(0, goal - value);

  return (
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
  );
}
