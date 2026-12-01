import { Handle, type Node, type NodeProps, Position } from '@xyflow/react';
import { cx } from '@/shared/lib/cx';
import type { TreeItem } from '../model/tree';
import styles from './TreeNode.module.css';

export type TreeNodeType = Node<{ item: TreeItem; selected: boolean; dimmed: boolean }, 'tree'>;

/** One node of the Agents tree: a glowing orb for you, pills for groups and leaves. */
export function TreeNode({ data: { item, selected, dimmed } }: NodeProps<TreeNodeType>) {
  return (
    <div
      className={cx(
        styles.node,
        styles[item.kind],
        selected && styles.selected,
        dimmed && styles.dimmed,
      )}
    >
      {item.kind !== 'root' && (
        <Handle type="target" position={Position.Left} className={styles.handle} />
      )}
      {item.kind === 'root' ? <span className={styles.orb} aria-hidden /> : null}
      <span className={styles.label}>{item.label}</span>
      {item.count !== undefined && <span className={styles.count}>{item.count}</span>}
      {item.vacancy && <span className={styles.count}>{item.vacancy.tier}</span>}
      {item.kind !== 'skill' && item.kind !== 'vacancy' && (
        <Handle type="source" position={Position.Right} className={styles.handle} />
      )}
    </div>
  );
}
