import { describe, expect, it } from 'vitest';
import type { Vacancy } from '@/entities/vacancy';
import { sortVacancies } from './sort';

const v = (
  company: string,
  tier: 'A' | 'B' | 'C',
  found: string,
  posted: string,
  starred = false,
) => ({ id: company, company, tier, found, posted, starred }) as Vacancy;

const items = [
  v('Bravo', 'B', '2026-12-02', '2026-12-01'),
  v('alpha', 'A', '2026-11-30', ''),
  v('Charlie', 'C', '2026-12-01', '2026-11-20', true),
];
const order = (sort: Parameters<typeof sortVacancies>[1]) =>
  sortVacancies(items, sort).map((x) => x.company);

describe('sortVacancies', () => {
  it('orders by each option', () => {
    expect(order('recommended')).toEqual(['alpha', 'Bravo', 'Charlie']);
    expect(order('starred')).toEqual(['Charlie', 'alpha', 'Bravo']);
    expect(order('found')).toEqual(['Bravo', 'Charlie', 'alpha']);
    expect(order('posted')).toEqual(['Bravo', 'Charlie', 'alpha']);
    expect(order('company')).toEqual(['alpha', 'Bravo', 'Charlie']);
  });
});
