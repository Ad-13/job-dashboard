import { describe, expect, it } from 'vitest';
import { isSeparatorRow, separatorsBefore } from './separators';

describe('month and day separators', () => {
  it('tells separator rows from applications by the empty role', () => {
    expect(isSeparatorRow(['December 2026', '20 applications'])).toBe(true);
    expect(isSeparatorRow(['2026-12-02', 'Wednesday · 18 applications', ''])).toBe(true);
    expect(isSeparatorRow(['2026-12-02', 'Divio', 'Senior Frontend Developer'])).toBe(false);
    expect(isSeparatorRow([])).toBe(false);
  });

  it('adds a month and a day row for a new month, only a day row for a new day', () => {
    expect(separatorsBefore('2026-12-02', '2026-12-02')).toEqual([]);

    const newDay = separatorsBefore('2026-12-03', '2026-12-02');
    expect(newDay).toHaveLength(1);
    expect(newDay[0]?.[0]).toBe("'2026-12-03");
    expect(newDay[0]?.[1]).toContain('COUNTIFS($B$3:$B,DATE(2026,12,3),$D$3:$D,"<>")');

    const newMonth = separatorsBefore('2027-01-04', '2026-12-30');
    expect(newMonth.map((row) => row[0])).toEqual(["'January 2027", "'2027-01-04"]);
    expect(newMonth[0]).toHaveLength(17);

    // The first application in an empty tab gets both separators too.
    expect(separatorsBefore('2026-11-30', '')).toHaveLength(2);
  });
});
