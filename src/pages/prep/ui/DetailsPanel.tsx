import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { DIALOG_KINDS, DIALOG_OUTCOMES, type Dialog, outcomeTone } from '@/entities/dialog';
import { useUpdateDialogMeta } from '@/features/dialogs/useDialogMutations';
import { Badge, Button } from '@/shared/ui';
import styles from './Dialogs.module.css';
import { NoteMarkdown } from './NoteMarkdown';

/** Read view: the facts as a short list and the notes rendered from Markdown. */
function DetailsView({ dialog, onEdit }: { dialog: Dialog; onEdit: () => void }) {
  const facts: [string, React.ReactNode][] = [
    ['Company', dialog.company || '—'],
    ['Kind', dialog.kind || '—'],
    ['Date', dialog.date || '—'],
    [
      'Outcome',
      <Badge key="o" tone={outcomeTone(dialog.outcome)}>
        {dialog.outcome}
      </Badge>,
    ],
    [
      'Tags',
      dialog.tags.length ? (
        <span key="t" className={styles.tagRow}>
          {dialog.tags.map((tag) => (
            <Badge key={tag} tone="note">
              {tag}
            </Badge>
          ))}
        </span>
      ) : (
        '—'
      ),
    ],
  ];

  return (
    <div className={styles.details}>
      <dl className={styles.facts}>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.notesBox}>
        {dialog.notes.trim() ? (
          <NoteMarkdown>{dialog.notes}</NoteMarkdown>
        ) : (
          <p className={styles.hint}>
            No notes yet. What did you learn, what to prepare next time?
          </p>
        )}
      </div>
      <div className={styles.editorActions}>
        <Button variant="primary" onClick={onEdit}>
          <Pencil size={14} aria-hidden /> Edit
        </Button>
      </div>
    </div>
  );
}

/** Edit form. Saving switches back to the read view. */
function DetailsForm({ dialog, onDone }: { dialog: Dialog; onDone: () => void }) {
  const update = useUpdateDialogMeta();
  const [meta, setMeta] = useState({
    title: dialog.title,
    company: dialog.company,
    kind: dialog.kind,
    date: dialog.date,
    outcome: dialog.outcome,
    tags: dialog.tags.join('; '),
    notes: dialog.notes,
  });
  const set = (patch: Partial<typeof meta>) => setMeta({ ...meta, ...patch });

  return (
    <form
      className={styles.details}
      onSubmit={(event) => {
        event.preventDefault();
        if (!meta.title.trim()) return;
        update.mutate({
          dialog,
          meta: {
            ...meta,
            title: meta.title.trim(),
            tags: meta.tags
              .split(';')
              .map((t) => t.trim())
              .filter(Boolean),
          },
        });
        onDone();
      }}
    >
      <div className={styles.detailsGrid}>
        <label className={styles.field}>
          <span>Title</span>
          <input
            required
            className={styles.input}
            value={meta.title}
            onChange={(e) => set({ title: e.target.value })}
          />
        </label>
        <label className={styles.field}>
          <span>Company</span>
          <input
            className={styles.input}
            value={meta.company}
            onChange={(e) => set({ company: e.target.value })}
          />
        </label>
        <label className={styles.field}>
          <span>Kind</span>
          <select
            className={styles.select}
            value={meta.kind}
            onChange={(e) => set({ kind: e.target.value })}
          >
            {DIALOG_KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>Outcome</span>
          <select
            className={styles.select}
            value={meta.outcome}
            onChange={(e) => set({ outcome: e.target.value })}
          >
            {DIALOG_OUTCOMES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>Date</span>
          <input
            type="date"
            className={styles.input}
            value={meta.date}
            onChange={(e) => set({ date: e.target.value })}
          />
        </label>
        <label className={styles.field}>
          <span>Tags (separate with ;)</span>
          <input
            className={styles.input}
            value={meta.tags}
            onChange={(e) => set({ tags: e.target.value })}
          />
        </label>
      </div>
      <label className={styles.field}>
        <span>Notes (Markdown: **bold**, - list, ## heading, [link](https://…))</span>
        <textarea
          rows={10}
          className={`${styles.textarea} ${styles.mono}`}
          value={meta.notes}
          onChange={(e) => set({ notes: e.target.value })}
        />
      </label>
      <div className={styles.editorActions}>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={update.isPending}>
          Save
        </Button>
      </div>
    </form>
  );
}

/** The "Notes and details" tab: read view by default, Edit switches to the form. */
export function DetailsPanel({ dialog }: { dialog: Dialog }) {
  const [editing, setEditing] = useState(false);
  return editing ? (
    <DetailsForm dialog={dialog} onDone={() => setEditing(false)} />
  ) : (
    <DetailsView dialog={dialog} onEdit={() => setEditing(true)} />
  );
}
