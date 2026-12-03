import { useSuspenseQuery } from '@tanstack/react-query';
import { ExternalLink, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { dialogsQuery, isPractice, useDialogRepository } from '@/entities/dialog';
import { PREP_SHEET_URL } from '@/shared/config/sheet';
import { Badge, Button, PageHeader, Segmented } from '@/shared/ui';
import { DialogList } from './ui/DialogList';
import styles from './ui/Dialogs.module.css';
import { DialogView } from './ui/DialogView';
import { NewDialogForm } from './ui/NewDialogForm';

type Filter = 'all' | 'real' | 'practice';

/**
 * Prep: everything for calls and interviews. Step 1 is Dialogs (record a real conversation,
 * write the better answer, rehearse new ones). Cheat sheet and Before a call come next.
 */
export function PrepPage() {
  const { data } = useSuspenseQuery(dialogsQuery(useDialogRepository()));
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = useState(false);
  const filter = (
    ['real', 'practice'].includes(params.get('filter') ?? '') ? params.get('filter') : 'all'
  ) as Filter;

  const set = (key: string, value: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === null) next.delete(key);
      else next.set(key, value);
      return next;
    });

  const sorted = [...data.items].sort(
    (a, b) => b.date.localeCompare(a.date) || b.rowNumber - a.rowNumber,
  );
  const visible = sorted.filter(
    (d) => filter === 'all' || (filter === 'practice' ? isPractice(d) : !isPractice(d)),
  );
  const selectedRow = Number(params.get('row')) || visible[0]?.rowNumber || null;
  const selected = data.items.find((d) => d.rowNumber === selectedRow) ?? null;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Prep"
        lede="Record how a call went, write the answer you will give next time, and rehearse."
        aside={
          <a
            className={styles.headLink}
            href={PREP_SHEET_URL}
            target="_blank"
            rel="noreferrer noopener"
          >
            Job Prep sheet <ExternalLink size={13} aria-hidden />
          </a>
        }
      />

      <nav className={styles.tabs} aria-label="Prep sections">
        <span className={styles.tab} aria-current="page">
          Dialogs
        </span>
        <span className={styles.tab} aria-disabled="true" title="Next step">
          Cheat sheet <Badge tone="neutral">soon</Badge>
        </span>
        <span className={styles.tab} aria-disabled="true" title="Next step">
          Before a call <Badge tone="neutral">soon</Badge>
        </span>
      </nav>

      {data.invalid.length > 0 && (
        <p className={styles.warning} role="status">
          <Badge tone="warning">{data.invalid.length} rows skipped</Badge> Dialogs rows{' '}
          {data.invalid.map((r) => r.rowNumber).join(', ')} could not be read.
        </p>
      )}

      <div className={styles.layout}>
        <aside className={styles.side}>
          <Button variant="primary" onClick={() => setCreating(true)} className={styles.newButton}>
            <Plus size={15} aria-hidden /> New conversation
          </Button>
          {creating && (
            <NewDialogForm
              onCancel={() => setCreating(false)}
              onCreated={(row) => {
                setCreating(false);
                set('row', String(row));
              }}
            />
          )}
          <Segmented
            label="Filter"
            value={filter}
            onChange={(v) => set('filter', v === 'all' ? null : v)}
            options={[
              { value: 'all', label: 'All', count: sorted.length },
              { value: 'real', label: 'Real', count: sorted.filter((d) => !isPractice(d)).length },
              {
                value: 'practice',
                label: 'Practice',
                count: sorted.filter(isPractice).length,
              },
            ]}
          />
          <DialogList
            dialogs={visible}
            selected={selected?.rowNumber ?? null}
            onSelect={(row) => set('row', String(row))}
          />
        </aside>

        {selected ? (
          <DialogView key={selected.rowNumber} dialog={selected} />
        ) : (
          <p className={styles.listEmpty}>Create a conversation to start.</p>
        )}
      </div>
    </div>
  );
}
