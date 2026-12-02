import { describe, expect, it } from 'vitest';
import { daysUntil, relativeDay, sheetDate } from './dates';

describe('dates', () => {
  const today = new Date(2026, 10, 30, 21, 0);

  it('counts whole calendar days regardless of the time of day', () => {
    expect(daysUntil('2026-12-14', today)).toBe(14);
    expect(daysUntil('2026-11-30', today)).toBe(0);
    expect(daysUntil('2026-11-27', today)).toBe(-3);
  });

  it('formats relative days in plain English', () => {
    expect(relativeDay('2026-12-14', today)).toBe('in 14 days');
    expect(relativeDay('2026-11-30', today)).toBe('today');
    expect(relativeDay('2026-11-29', today)).toBe('yesterday');
  });
});

describe('sheetDate', () => {
  it('turns a serial number from an unformatted date cell into an ISO date', () => {
    expect(sheetDate('46356')).toBe('2026-11-30');
    expect(sheetDate('2026-12-02')).toBe('2026-12-02');
    expect(sheetDate(undefined)).toBe('');
  });
});
