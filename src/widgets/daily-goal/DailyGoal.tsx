import { Flame } from 'lucide-react';
import { Link } from 'react-router';
import { cx } from '@/shared/lib/cx';
import styles from './DailyGoal.module.css';

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr'];

/**
 * The goal of the day as the first thing on Today: one slot per application of the goal,
 * extra applications as bonus slots (going over is welcome), the working week below it,
 * and the streak of working days that reached the goal.
 */
export function DailyGoal({
  today,
  goal,
  weekDays,
  weekTotal,
  streak,
  todayIndex,
}: {
  today: number;
  goal: number;
  /** Seven counts, Monday first; the card shows the five working days. */
  weekDays: number[];
  weekTotal: number;
  streak: number;
  todayIndex: number;
}) {
  const weekGoal = goal * DAYS.length;
  const extra = Math.max(0, today - goal);
  const left = Math.max(0, goal - today);
  const done = left === 0;
  const message = done
    ? extra > 0
      ? `Goal reached, ${extra} more on top.`
      : 'Goal reached. Anything more is a bonus.'
    : today === 0
      ? `${goal} applications today. Start with the first A match.`
      : `${left} more to reach today's goal.`;

  return (
    <section className={cx(styles.card, done && styles.done)} aria-label="Daily goal">
      <div className={styles.head}>
        <div>
          <p className={styles.kicker}>Today's goal</p>
          <p className={styles.count}>
            <strong>{today}</strong>
            <span>/ {goal}</span>
          </p>
          <p className={styles.message}>{message}</p>
        </div>
        <div className={styles.streak} title="Working days in a row that reached the goal">
          <Flame size={18} aria-hidden />
          <strong>{streak}</strong>
          <span>{streak === 1 ? 'day' : 'days'} in a row</span>
        </div>
      </div>

      <ol className={styles.slots} aria-label={`${today} of ${goal} applications today`}>
        {Array.from({ length: goal + extra }, (_, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: slots are positions, not items
            key={i}
            className={cx(styles.slot, i < today && styles.filled, i >= goal && styles.bonus)}
          />
        ))}
      </ol>

      <div className={styles.week}>
        <div className={styles.weekLine}>
          <span>This week</span>
          <span>
            <strong>{weekTotal}</strong> / {weekGoal}
          </span>
        </div>
        <span className={styles.track}>
          <span
            className={styles.fill}
            style={{ width: `${Math.min(100, (weekTotal / Math.max(1, weekGoal)) * 100)}%` }}
          />
        </span>
        <ul className={styles.days}>
          {DAYS.map((day, i) => (
            <li
              key={day}
              className={cx(
                styles.day,
                (weekDays[i] ?? 0) >= goal && styles.dayDone,
                i === todayIndex && styles.dayToday,
              )}
            >
              <span>{day}</span>
              <strong>{weekDays[i] ?? 0}</strong>
            </li>
          ))}
        </ul>
        <Link to="/settings" className={styles.settings}>
          Change goal
        </Link>
      </div>
    </section>
  );
}
