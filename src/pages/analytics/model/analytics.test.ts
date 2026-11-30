import { describe, expect, it } from 'vitest';
import { buildAnalytics, weekStart } from './analytics';

describe('analytics', () => {
  it('groups dates by Monday of their week', () => {
    expect(weekStart('2026-11-30')).toBe('2026-11-30'); // a Monday
    expect(weekStart('2026-12-06')).toBe('2026-11-30'); // the Sunday after
    expect(weekStart('2026-12-07')).toBe('2026-12-07');
  });

  it('counts the funnel, tiers and weekly activity', () => {
    const v = (
      tier: 'A' | 'B' | 'C',
      status: 'new' | 'applying',
      found: string,
      source = 'Indeed',
    ) => ({ tier, status, found, source }) as never;
    const a = (status: string, dateApplied: string) => ({ status, dateApplied }) as never;

    const result = buildAnalytics(
      [
        v('A', 'new', '2026-11-30'),
        v('B', 'applying', '2026-12-01', 'Greenhouse'),
        v('A', 'new', '2026-11-20'),
      ],
      [a('Applied', '2026-11-30'), a('Tech interview', '2026-11-25')],
    );

    expect(result.funnel.map((s) => s.count)).toEqual([3, 1, 2, 1, 0]);
    expect(result.byTier).toEqual([
      { tier: 'A', count: 2 },
      { tier: 'B', count: 1 },
      { tier: 'C', count: 0 },
    ]);
    expect(result.weekly).toEqual([
      { week: '2026-11-16', found: 1, applied: 0 },
      { week: '2026-11-23', found: 0, applied: 1 },
      { week: '2026-11-30', found: 2, applied: 1 },
    ]);
    expect(result.replyRate).toBe(0.5);
  });
});
