import { describe, expect, it } from 'vitest';
import { parseRows } from '@/shared/api/parse-rows';
import { vacancyLinks } from './links';
import { SAMPLE_VACANCY_ROWS } from './sample-rows';
import { VacancySchema, vacancyFromRow } from './vacancy';

describe('vacancy rows', () => {
  it('parses the sample rows, splitting flags and keeping row numbers', () => {
    const { items, invalid } = parseRows(SAMPLE_VACANCY_ROWS, vacancyFromRow, VacancySchema);

    expect(invalid).toEqual([]);
    expect(items).toHaveLength(4);
    expect(items[0]?.rowNumber).toBe(3);
    expect(items[2]?.flags).toEqual(['German in meetings', '1 h commute']);
    expect(items[0]?.foundUrl).toBe('https://example.com/boards/northwind-frontend');
    expect(items[1]?.companyUrl).toBe('');
    expect(items[0]?.sourceNote).toMatch(/^Example note/);
    expect(items[1]?.sourceNote).toBe('');
  });

  it('returns only https outside links and hides "found at" when it is the posting', () => {
    expect(
      vacancyLinks({
        link: 'https://a.example/job',
        foundUrl: 'https://a.example/job',
        companyUrl: 'javascript:alert(1)',
      }),
    ).toEqual({ posting: 'https://a.example/job', foundAt: null, company: null });
    expect(
      vacancyLinks({
        link: 'https://a.example/job',
        foundUrl: 'https://board.example/1',
        companyUrl: 'https://a.example',
      }),
    ).toEqual({
      posting: 'https://a.example/job',
      foundAt: 'https://board.example/1',
      company: 'https://a.example',
    });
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
