import { useSyncExternalStore } from 'react';
import { safeStorage } from './safe-storage';

/** Applications per week. Ten matches the pace of early December 2026; Andrew can change it in Settings. */
export const DEFAULT_WEEKLY_GOAL = 10;
export const WEEKLY_GOAL_LIMITS = { min: 1, max: 50 } as const;

const STORAGE_KEY = 'job-dashboard:weekly-goal';

const clamp = (n: number) =>
  Math.min(WEEKLY_GOAL_LIMITS.max, Math.max(WEEKLY_GOAL_LIMITS.min, Math.round(n)));

function load(): number {
  const saved = Number(safeStorage.get(STORAGE_KEY));
  return Number.isFinite(saved) && saved > 0 ? clamp(saved) : DEFAULT_WEEKLY_GOAL;
}

/* Same tiny external store as appearance: Settings writes, the Today page re-renders. */
let current = load();
const listeners = new Set<() => void>();

export const weeklyGoalStore = {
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

export const useWeeklyGoal = () =>
  useSyncExternalStore(weeklyGoalStore.subscribe, weeklyGoalStore.get, weeklyGoalStore.get);
