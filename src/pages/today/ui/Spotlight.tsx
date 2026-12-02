import { useId } from 'react';
import type { TodaySummary } from '../model/summary';
import styles from './Spotlight.module.css';

/** "+50%", "new" or "" for a week-over-week change. */
function change(current: number, previous: number) {
  if (previous === 0) return current > 0 ? { text: 'new', up: true } : null;
  const pct = Math.round(((current - previous) / previous) * 100);
  return { text: `${pct > 0 ? '+' : ''}${pct}%`, up: pct >= 0 };
}

/** Area sparkline of a short series; the last point (today) is marked. */
function Sparkline({ values }: { values: number[] }) {
  const id = useId();
  const w = 240;
  const h = 64;
  const max = Math.max(1, ...values);
  const step = w / Math.max(1, values.length - 1);
  const points = values.map((v, i) => [i * step, h - 6 - (v / max) * (h - 14)] as const);
  const line = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');
  const last = points.at(-1) ?? [w, h];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={styles.spark} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill="currentColor" />
    </svg>
  );
}

function Delta({ current, previous }: { current: number; previous: number }) {
  const d = change(current, previous);
  if (!d) return null;
  return (
    <em className={d.up ? styles.up : styles.down}>
      {d.up ? '↑' : '↓'} {d.text}
    </em>
  );
}

/**
 * Stats as one highlighted card with a 14-day trend plus smaller cards with
 * week-over-week change. Used by skins with SKIN_FEATURES.stats = "spotlight".
 */
export function Spotlight({
  summary,
  dueSoon,
  goal,
}: {
  summary: TodaySummary;
  dueSoon: number;
  goal: number;
}) {
  const found14 = summary.foundTrend.reduce((a, b) => a + b, 0);

  return (
    <section className={styles.grid} aria-label="Key numbers">
      <article className={styles.feature}>
        <strong>{found14}</strong>
        <span>Found, last 14 days</span>
        <Sparkline values={summary.foundTrend} />
      </article>
      <article className={styles.card}>
        <strong>{summary.toApply.length}</strong>
        <span>To apply</span>
        <small>tier A and B, new</small>
      </article>
      <article className={styles.card}>
        <strong>{summary.week.found}</strong>
        <span>Found this week</span>
        <Delta current={summary.week.found} previous={summary.prevWeek.found} />
      </article>
      <article className={styles.card}>
        <strong>{summary.week.applied}</strong>
        <span>Applied this week</span>
        <small>goal {goal}</small>
        <Delta current={summary.week.applied} previous={summary.prevWeek.applied} />
      </article>
      <article className={styles.card}>
        <strong>{dueSoon}</strong>
        <span>Follow-ups due</span>
        <small>within 3 days</small>
      </article>
    </section>
  );
}
