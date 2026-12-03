import { describe, expect, it } from 'vitest';
import { isFoundToday } from './freshness';

describe('isFoundToday', () => {
  const now = new Date(2026, 11, 3, 9, 30); // 3 Dec 2026, local time

  it('is true for a vacancy found on the same local day', () => {
    expect(isFoundToday({ found: '2026-12-03' }, now)).toBe(true);
  });

  it('is false for yesterday and for an empty date', () => {
    expect(isFoundToday({ found: '2026-12-02' }, now)).toBe(false);
    expect(isFoundToday({ found: '' }, now)).toBe(false);
  });
});
