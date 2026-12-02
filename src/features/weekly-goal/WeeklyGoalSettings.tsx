import {
  DAILY_GOAL_LIMITS,
  dailyGoalStore,
  useDailyGoal,
  WORKDAYS_PER_WEEK,
} from '@/shared/lib/weekly-goal';
import { Button } from '@/shared/ui';
import styles from './WeeklyGoalSettings.module.css';

const PRESETS = [3, 5, 8, 10];

/** How many applications per working day the Today page counts towards. */
export function WeeklyGoalSettings() {
  const goal = useDailyGoal();

  return (
    <div className={styles.goal}>
      <div className={styles.stepper}>
        <Button
          variant="secondary"
          aria-label="One less"
          disabled={goal <= DAILY_GOAL_LIMITS.min}
          onClick={() => dailyGoalStore.set(goal - 1)}
        >
          −
        </Button>
        <output className={styles.value} aria-live="polite">
          {goal}
          <span> per day · {goal * WORKDAYS_PER_WEEK} per week</span>
        </output>
        <Button
          variant="secondary"
          aria-label="One more"
          disabled={goal >= DAILY_GOAL_LIMITS.max}
          onClick={() => dailyGoalStore.set(goal + 1)}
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
            onClick={() => dailyGoalStore.set(preset)}
          >
            {preset}
          </Button>
        ))}
      </div>
    </div>
  );
}
