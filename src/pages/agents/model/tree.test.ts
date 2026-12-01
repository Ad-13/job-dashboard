import { describe, expect, it } from 'vitest';
import type { Vacancy } from '@/entities/vacancy';
import { buildTree } from './tree';

const v = (id: string, tier: 'A' | 'B' | 'C', status = 'new') =>
  ({ id, tier, status, company: id }) as Vacancy;

describe('agents tree', () => {
  it('puts open vacancies under their tier and centres each parent on its children', () => {
    const items = buildTree([v('x', 'A'), v('y', 'A'), v('z', 'B', 'skipped')]);
    const tierA = items.find((i) => i.id === 'g-tier-A');
    const leaves = items.filter((i) => i.parent === 'g-tier-A');

    expect(items.some((i) => i.id === 'g-tier-B')).toBe(false); // skipped ones are hidden
    expect(leaves.map((l) => l.label)).toEqual(['x', 'y']);
    expect(tierA?.position.y).toBe(
      ((leaves[0]?.position.y ?? 0) + (leaves[1]?.position.y ?? 0)) / 2,
    );
    expect(items.filter((i) => i.kind === 'root')).toHaveLength(1);
  });
});
