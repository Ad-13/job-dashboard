import type { Vacancy } from '@/entities/vacancy';
import { AGENTS, type Agent } from './agents';

export type TreeKind = 'root' | 'group' | 'skill' | 'vacancy';

export interface TreeItem {
  id: string;
  label: string;
  kind: TreeKind;
  parent?: string;
  count?: number;
  agent?: Agent;
  vacancy?: Vacancy;
  position: { x: number; y: number };
}

const X = { root: 0, group: 300, leaf: 580 } as const;
const LEAF_GAP = 48;

/**
 * Lays out a left-to-right tree: you → groups (commands, helpers, vacancy tiers) → leaves.
 * Leaves are stacked; each parent sits at the middle of its children, so lines fan out evenly.
 * Pure: the page passes the vacancies, tests can check the layout.
 */
export function buildTree(vacancies: Vacancy[]): TreeItem[] {
  const open = vacancies.filter((v) => v.status === 'new' || v.status === 'applying');
  const groups: Array<{
    id: string;
    label: string;
    leaves: Omit<TreeItem, 'position' | 'parent'>[];
  }> = [
    {
      id: 'g-commands',
      label: 'Commands',
      leaves: AGENTS.filter((a) => a.kind === 'command').map(toLeaf),
    },
    {
      id: 'g-helpers',
      label: 'Helpers',
      leaves: AGENTS.filter((a) => a.kind !== 'command').map(toLeaf),
    },
    ...(['A', 'B', 'C'] as const).map((tier) => ({
      id: `g-tier-${tier}`,
      label: `Tier ${tier} vacancies`,
      leaves: open
        .filter((v) => v.tier === tier)
        .map((v) => ({ id: `v-${v.id}`, label: v.company, kind: 'vacancy' as const, vacancy: v })),
    })),
  ].filter((g) => g.leaves.length > 0);

  const items: TreeItem[] = [];
  let slot = 0;
  const groupYs: number[] = [];
  for (const group of groups) {
    const first = slot;
    for (const leaf of group.leaves) {
      items.push({ ...leaf, parent: group.id, position: { x: X.leaf, y: slot * LEAF_GAP } });
      slot += 1;
    }
    const y = ((first + slot - 1) / 2) * LEAF_GAP;
    groupYs.push(y);
    items.push({
      id: group.id,
      label: group.label,
      kind: 'group',
      parent: 'root',
      count: group.leaves.length,
      position: { x: X.group, y },
    });
    slot += 1; // a free slot between groups
  }
  const rootY = groupYs.length ? (Math.min(...groupYs) + Math.max(...groupYs)) / 2 : 0;
  items.push({ id: 'root', label: 'Andrew', kind: 'root', position: { x: X.root, y: rootY - 40 } });
  return items;
}

function toLeaf(agent: Agent) {
  return { id: `s-${agent.id}`, label: agent.name, kind: 'skill' as const, agent };
}
