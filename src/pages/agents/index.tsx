import { Background, Controls, type Edge, MarkerType, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useState } from 'react';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { safeStorage } from '@/shared/lib/safe-storage';
import { Badge, type BadgeTone, PageHeader, Panel, Segmented } from '@/shared/ui';
import styles from './AgentsPage.module.css';
import { AGENTS, type AgentKind, COMMANDS, FLOW } from './model/agents';
import { AgentNode, type AgentNodeType } from './ui/AgentNode';
import { AgentTree } from './ui/AgentTree';

type View = 'tree' | 'flow';
const VIEW_KEY = 'job-dashboard:agents-view';

const KIND: Record<AgentKind, { label: string; tone: BadgeTone }> = {
  command: { label: 'Command', tone: 'accent' },
  helper: { label: 'Helper', tone: 'neutral' },
  data: { label: 'Data', tone: 'success' },
  meta: { label: 'Meta', tone: 'warning' },
};

// Defined once at module level: React Flow warns and re-mounts nodes if this object changes.
const nodeTypes = { agent: AgentNode };

// Fixed layout: a small, stable graph reads better than an auto-layout that moves on every change.
const POSITIONS: Record<string, { x: number; y: number }> = {
  'job-digest': { x: 0, y: 110 },
  package: { x: 600, y: 110 },
  fit: { x: 900, y: 0 },
  voice: { x: 900, y: 110 },
  interview: { x: 900, y: 220 },
  tracker: { x: 600, y: 260 },
};

const nodes: AgentNodeType[] = [
  {
    id: 'dashboard',
    type: 'agent',
    position: { x: 300, y: 110 },
    data: { label: 'Job Dashboard', variant: 'hub' },
  },
  ...AGENTS.flatMap((agent): AgentNodeType[] => {
    const position = POSITIONS[agent.id];
    return position
      ? [
          {
            id: agent.id,
            type: 'agent',
            position,
            data: { label: agent.name, variant: agent.kind },
          },
        ]
      : [];
  }),
];

const edges: Edge[] = FLOW.map((edge) => ({
  id: `${edge.from}-${edge.to}`,
  source: edge.from,
  target: edge.to,
  sourceHandle: edge.out ?? 'right',
  targetHandle: `${edge.in ?? 'left'}-in`,
  type: 'smoothstep',
  label: edge.label,
  markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
}));

export function AgentsPage() {
  const [view, setView] = useState<View>(() =>
    safeStorage.get(VIEW_KEY) === 'flow' ? 'flow' : 'tree',
  );
  const changeView = (next: View) => {
    setView(next);
    safeStorage.set(VIEW_KEY, next);
  };

  return (
    <div className={styles.page}>
      <PageHeader
        title="Agents"
        lede="The Claude skills behind the dashboard and how work flows between them."
        aside={
          <Segmented
            label="View"
            value={view}
            onChange={changeView}
            options={[
              { value: 'tree', label: 'Tree' },
              { value: 'flow', label: 'Flow' },
            ]}
          />
        }
      />

      <Panel title="Commands" flush>
        <ul className={styles.commands}>
          {COMMANDS.map(({ command, what }) => (
            <li key={command}>
              <code>{command}</code>
              <span>{what}</span>
              {/* A <placeholder> needs a real value, so that command is copied from a vacancy instead. */}
              {!command.includes('<') && (
                <CopyCommandButton command={command} label="Copy" variant="ghost" />
              )}
            </li>
          ))}
        </ul>
      </Panel>

      {view === 'tree' ? (
        <Panel title="Map" flush>
          <AgentTree />
        </Panel>
      ) : (
        <Panel title="Flow" flush>
          <div className={styles.flow}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.12 }}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              zoomOnScroll={false}
              preventScrolling={false}
              proOptions={{ hideAttribution: true }}
            >
              <Background gap={24} size={1} />
              {/* Zoom in/out and "fit" buttons; the wheel scrolls the page, so zoom lives here and in pinch. */}
              <Controls showInteractive={false} position="bottom-right" />
            </ReactFlow>
          </div>
        </Panel>
      )}

      <div className={styles.grid}>
        {AGENTS.map((agent) => (
          <Panel
            key={agent.id}
            title={agent.name}
            actions={<Badge tone={KIND[agent.kind].tone}>{KIND[agent.kind].label}</Badge>}
          >
            <p className={styles.summary}>{agent.summary}</p>
            <dl className={styles.io}>
              {agent.reads.length > 0 && (
                <div>
                  <dt>Reads</dt>
                  <dd>{agent.reads.join(', ')}</dd>
                </div>
              )}
              {agent.writes.length > 0 && (
                <div>
                  <dt>Writes</dt>
                  <dd>{agent.writes.join(', ')}</dd>
                </div>
              )}
            </dl>
            {agent.command && (
              <div className={styles.command}>
                <code>{agent.command}</code>
                {/* Commands with a <placeholder> need a real value, so they are copied from a vacancy instead. */}
                {!agent.command.includes('<') && (
                  <CopyCommandButton command={agent.command} label="Copy" variant="ghost" />
                )}
              </div>
            )}
          </Panel>
        ))}
      </div>
    </div>
  );
}
