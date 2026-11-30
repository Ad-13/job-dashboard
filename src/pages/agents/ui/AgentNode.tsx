import { Handle, type Node, type NodeProps, Position } from '@xyflow/react';
import { cx } from '@/shared/lib/cx';
import styles from './AgentNode.module.css';

export type AgentNodeData = {
  label: string;
  variant: 'command' | 'helper' | 'data' | 'meta' | 'hub';
};
export type AgentNodeType = Node<AgentNodeData, 'agent'>;

const SIDES = [
  ['top', Position.Top],
  ['right', Position.Right],
  ['bottom', Position.Bottom],
  ['left', Position.Left],
] as const;

/**
 * A node with an invisible source and target handle on every side, so each edge
 * can pick the sides that give the shortest, non-crossing route
 * (for example tracker → dashboard leaves on the left and enters from below).
 */
export function AgentNode({ data }: NodeProps<AgentNodeType>) {
  return (
    <div className={cx(styles.node, styles[data.variant])}>
      {data.label}
      {SIDES.map(([id, position]) => (
        <span key={id}>
          <Handle type="source" id={id} position={position} className={styles.handle} />
          <Handle type="target" id={`${id}-in`} position={position} className={styles.handle} />
        </span>
      ))}
    </div>
  );
}
