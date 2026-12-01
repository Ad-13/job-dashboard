import { describe, expect, it } from 'vitest';
import type { Vacancy } from '@/entities/vacancy';
import { buildTodaySummary } from './summary';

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
    expect(summary.week.found).toBe(3);
    expect(summary.prevWeek.found).toBe(1);
  });
});
