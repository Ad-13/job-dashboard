import { describe, expect, it } from 'vitest';
import type { Vacancy } from '@/entities/vacancy';
import { buildTodaySummary, goalStreak } from './summary';

const vacancy = (found: string) => ({ found, status: 'new', tier: 'B', posted: '' }) as Vacancy;

describe('today summary trend', () => {
  it('counts vacancies per day for the last 14 days and splits this week from the week before', () => {
    const now = new Date('2026-12-01T12:00:00');
    const summary = buildTodaySummary(
      [
        vacancy('2026-12-01'),
        vacancy('2026-12-01'),
        vacancy('2026-11-28'),
        vacancy('2026-11-22'),
        vacancy('2026-11-01'),
      ],
      [],
      now,
    );
    expect(summary.foundTrend).toHaveLength(14);
    expect(summary.foundTrend.at(-1)).toBe(2);
    expect(summary.foundTrend.reduce((a, b) => a + b, 0)).toBe(4);
    // Calendar weeks: Monday 2026-11-30 starts this week; 11-28 is last week, 11-22 the week before.
    expect(summary.week.found).toBe(2);
    expect(summary.prevWeek.found).toBe(1);
  });

  it('counts applications from both tabs per day of this week', () => {
    const now = new Date('2026-12-02T09:00:00'); // a Wednesday
    const applied = (appliedOn: string, found = '2026-11-20') =>
      ({
        company: appliedOn,
        title: 'Dev',
        status: 'applied',
        tier: 'B',
        posted: '',
        appliedOn,
        found,
      }) as Vacancy;
    const summary = buildTodaySummary(
      [
        applied('2026-12-02'),
        applied('2026-12-02'),
        applied('', '2026-11-30'),
        applied('2026-11-27'),
      ],
      [{ company: 'Divio', role: 'Senior', dateApplied: '2026-12-01', nextStepDate: '' } as never],
      now,
    );
    expect(summary.weekDays).toEqual([1, 1, 2, 0, 0, 0, 0]);
    expect(summary.week.applied).toBe(4);
    expect(summary.prevWeek.applied).toBe(1);
  });
});

describe('goal streak', () => {
  const days = (counts: Record<string, number>) =>
    Object.entries(counts).flatMap(([iso, n]) => Array.from({ length: n }, () => iso));

  it('counts working days that reached the goal and skips the weekend', () => {
    const now = new Date('2026-12-02T10:00:00'); // Wednesday, nothing sent yet today
    const applied = days({ '2026-12-01': 5, '2026-11-30': 6, '2026-11-27': 5, '2026-11-26': 2 });
    // Tue + Mon + (weekend skipped) + Fri = 3; Thursday missed the goal.
    expect(goalStreak(applied, 5, now)).toBe(3);
    expect(goalStreak([...applied, ...days({ '2026-12-02': 5 })], 5, now)).toBe(4);
  });
});
