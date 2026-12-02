import { useQuery } from '@tanstack/react-query';
import { Background, Controls, type Edge, ReactFlow } from '@xyflow/react';
import { useState } from 'react';
import { useVacancyRepository, vacanciesQuery } from '@/entities/vacancy';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { VacancyDocuments } from '@/features/vacancy-documents';

import { Button, CompanyLine, TitleLine } from '@/shared/ui';
import { usePreviewLink } from '@/widgets/vacancy-quick-view/VacancyQuickView';
import { VacancyStage } from '@/widgets/vacancy-stage/VacancyStage';
import { buildTree, type TreeItem } from '../model/tree';
import styles from './AgentTree.module.css';
import { TreeNode, type TreeNodeType } from './TreeNode';

const nodeTypes = { tree: TreeNode };

/** Ids on the path from the root to this item, so the branch can be highlighted. */
function branchOf(items: TreeItem[], id: string | null) {
  const path = new Set<string>();
  let current = items.find((i) => i.id === id);
  while (current) {
    path.add(current.id);
    current = items.find((i) => i.id === current?.parent);
  }
  // Selecting a group also lights its children.
  for (const item of items) if (item.parent === id) path.add(item.id);
  return path;
}

/**
 * The Agents page as a tree: you in the centre, branches to skill groups and open vacancies.
 * Click a node to see its details on the right; the rest of the tree dims.
 */
export function AgentTree() {
  const { data } = useQuery(vacanciesQuery(useVacancyRepository()));
  const items = buildTree(data?.items ?? []);
  const [selectedId, setSelectedId] = useState<string | null>('root');
  const branch = branchOf(items, selectedId);
  const hasFocus = selectedId !== null && selectedId !== 'root';
  const selected = items.find((i) => i.id === selectedId);

  const nodes: TreeNodeType[] = items.map((item) => ({
    id: item.id,
    type: 'tree',
    position: item.position,
    data: { item, selected: item.id === selectedId, dimmed: hasFocus && !branch.has(item.id) },
  }));
  const edges: Edge[] = items
    .filter((item) => item.parent)
    .map((item) => ({
      id: `${item.parent}-${item.id}`,
      source: item.parent ?? '',
      target: item.id,
      className: hasFocus && branch.has(item.id) ? styles.edgeActive : styles.edge,
      animated: hasFocus && branch.has(item.id),
    }));

  return (
    <div className={styles.layout}>
      <div className={styles.canvas}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeClick={(_, node) => setSelectedId(node.id)}
          onPaneClick={() => setSelectedId('root')}
          fitView
          fitViewOptions={{ padding: 0.1 }}
          nodesDraggable={false}
          nodesConnectable={false}
          zoomOnScroll={false}
          preventScrolling={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={24} size={1} />
          <Controls showInteractive={false} position="bottom-right" />
        </ReactFlow>
      </div>
      <aside className={styles.details} aria-live="polite">
        {selected && <Details item={selected} items={items} />}
      </aside>
    </div>
  );
}

function Details({ item, items }: { item: TreeItem; items: TreeItem[] }) {
  const openPreview = usePreviewLink();

  if (item.agent) {
    const { agent } = item;
    return (
      <>
        <p className={styles.kicker}>Skill · {agent.kind}</p>
        <h3>{agent.name}</h3>
        <p>{agent.summary}</p>
        <dl>
          {agent.reads.length > 0 && (
            <>
              <dt>Reads</dt>
              <dd>{agent.reads.join(', ')}</dd>
            </>
          )}
          {agent.writes.length > 0 && (
            <>
              <dt>Writes</dt>
              <dd>{agent.writes.join(', ')}</dd>
            </>
          )}
        </dl>
        {agent.command && (
          <div className={styles.command}>
            <code>{agent.command}</code>
            {!agent.command.includes('<') && (
              <CopyCommandButton command={agent.command} label="Copy" variant="secondary" />
            )}
          </div>
        )}
      </>
    );
  }

  if (item.vacancy) {
    const v = item.vacancy;
    return (
      <>
        <p className={styles.kicker}>Vacancy · tier {v.tier}</p>
        <TitleLine status={<VacancyStage vacancy={v} />}>
          <h3>{v.title}</h3>
        </TitleLine>
        <p>
          <CompanyLine company={v.company} />
        </p>
        <p className={styles.muted}>{v.location}</p>
        {v.why && <p className={styles.muted}>{v.why}</p>}
        <VacancyDocuments vacancy={v} />
        <Button variant="primary" onClick={() => openPreview(v.id)}>
          Details
        </Button>
      </>
    );
  }

  const children = items.filter((i) => i.parent === item.id);
  return (
    <>
      <p className={styles.kicker}>{item.kind === 'root' ? 'You' : 'Group'}</p>
      <h3>{item.kind === 'root' ? 'Andrew' : item.label}</h3>
      <p className={styles.muted}>
        {item.kind === 'root'
          ? 'Skills you run from the chat and the open vacancies they work on. Click any node.'
          : `${children.length} items. Click one for details.`}
      </p>
      <ul>
        {children.map((child) => (
          <li key={child.id}>
            {child.label}
            {child.count !== undefined && <span>{child.count}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}
