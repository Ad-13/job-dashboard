import { useSyncExternalStore } from 'react';
import { safeStorage } from './safe-storage';

/**
 * Applications per working day. Andrew set 5 on 02.12.2026; Settings can change it.
 * The weekly goal is derived (five working days), so the two never disagree.
 */
export const DEFAULT_DAILY_GOAL = 5;
export const WORKDAYS_PER_WEEK = 5;
export const DAILY_GOAL_LIMITS = { min: 1, max: 30 } as const;

const STORAGE_KEY = 'job-dashboard:daily-goal';

const clamp = (n: number) =>
  Math.min(DAILY_GOAL_LIMITS.max, Math.max(DAILY_GOAL_LIMITS.min, Math.round(n)));

function load(): number {
  const saved = Number(safeStorage.get(STORAGE_KEY));
  return Number.isFinite(saved) && saved > 0 ? clamp(saved) : DEFAULT_DAILY_GOAL;
}

/* Same tiny external store as appearance: Settings writes, the Today page re-renders. */
let current = load();
const listeners = new Set<() => void>();

export const dailyGoalStore = {
  get: () => current,
  set(goal: number) {
    current = clamp(goal);
    safeStorage.set(STORAGE_KEY, String(current));
    for (const listener of listeners) listener();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export const useDailyGoal = () =>
  useSyncExternalStore(dailyGoalStore.subscribe, dailyGoalStore.get, dailyGoalStore.get);

export const useWeeklyGoal = () => useDailyGoal() * WORKDAYS_PER_WEEK;
