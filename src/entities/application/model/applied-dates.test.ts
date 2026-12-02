import { describe, expect, it } from 'vitest';
import { appliedDates } from './applied-dates';

describe('appliedDates', () => {
  it('merges both tabs, prefers "Applied on" and counts a tracked vacancy once', () => {
    const dates = appliedDates(
      [{ company: 'Divio', role: 'Senior Frontend Developer', dateApplied: '2026-11-30' }],
      [
        {
          company: 'Divio',
          title: 'Senior Frontend Developer',
          status: 'applied',
          appliedOn: '',
          found: '2026-11-29',
        },
        {
          company: 'Neuffer',
          title: 'Frontend Developer',
          status: 'applied',
          appliedOn: '2026-12-02',
          found: '2026-11-20',
        },
        {
          company: 'Xaver',
          title: 'Backend',
          status: 'applied',
          appliedOn: '',
          found: '2026-12-01',
        },
        {
          company: 'awork',
          title: 'Frontend',
          status: 'applying',
          appliedOn: '',
          found: '2026-12-02',
        },
      ],
    );
    expect(dates.sort()).toEqual(['2026-11-30', '2026-12-01', '2026-12-02']);
  });
});
