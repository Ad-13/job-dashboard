import { useWeeklyGoal, WEEKLY_GOAL_LIMITS, weeklyGoalStore } from '@/shared/lib/weekly-goal';
import { Button } from '@/shared/ui';
import styles from './WeeklyGoalSettings.module.css';

const PRESETS = [5, 10, 15, 20, 30];

/** How many applications per week the Today page counts towards. */
export function WeeklyGoalSettings() {
  const goal = useWeeklyGoal();

  return (
    <div className={styles.goal}>
      <div className={styles.stepper}>
        <Button
          variant="secondary"
          aria-label="One less"
          disabled={goal <= WEEKLY_GOAL_LIMITS.min}
          onClick={() => weeklyGoalStore.set(goal - 1)}
        >
          −
        </Button>
        <output className={styles.value} aria-live="polite">
          {goal}
          <span> per week</span>
        </output>
        <Button
          variant="secondary"
          aria-label="One more"
          disabled={goal >= WEEKLY_GOAL_LIMITS.max}
          onClick={() => weeklyGoalStore.set(goal + 1)}
        >
          +
        </Button>
      </div>
      <div className={styles.presets}>
        {PRESETS.map((preset) => (
          <Button
            key={preset}
            variant={preset === goal ? 'primary' : 'ghost'}
            aria-pressed={preset === goal}
            onClick={() => weeklyGoalStore.set(preset)}
          >
            {preset}
          </Button>
        ))}
      </div>
    </div>
  );
}
