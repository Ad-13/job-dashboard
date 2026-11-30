import { describe, expect, it } from 'vitest';
import { parseRows } from '@/shared/api/parse-rows';
import { SAMPLE_VACANCY_ROWS } from './sample-rows';
import { VacancySchema, vacancyFromRow } from './vacancy';

describe('vacancy rows', () => {
  it('parses the sample rows, splitting flags and keeping row numbers', () => {
    const { items, invalid } = parseRows(SAMPLE_VACANCY_ROWS, vacancyFromRow, VacancySchema);

    expect(invalid).toEqual([]);
    expect(items).toHaveLength(4);
    expect(items[0]?.rowNumber).toBe(3);
    expect(items[2]?.flags).toEqual(['German in meetings', '1 h commute']);
  });

  it('reports a broken row without dropping the valid ones', () => {
    const broken = ['30.11.2026', 'Acme', 'Dev', '', '', '', 'not a url', '', 'Z'];
    const { items, invalid } = parseRows(
      [SAMPLE_VACANCY_ROWS[0] ?? [], broken, ['', '', '']],
      vacancyFromRow,
      VacancySchema,
    );

    expect(items).toHaveLength(1);
    expect(invalid).toHaveLength(1);
    expect(invalid[0]?.rowNumber).toBe(4);
    expect(invalid[0]?.message).toMatch(/found|link|tier/);
  });
});
