import { useState } from 'react';
import { DIALOG_KINDS } from '@/entities/dialog';
import { useCreateDialog } from '@/features/dialogs/useDialogMutations';
import { isoDate } from '@/shared/lib/dates';
import { Button } from '@/shared/ui';
import styles from './Dialogs.module.css';

/** Starts a conversation: a real one to record, or a practice one to rehearse. */
export function NewDialogForm({
  onCreated,
  onCancel,
}: {
  onCreated: (rowNumber: number) => void;
  onCancel: () => void;
}) {
  const create = useCreateDialog();
  const [form, setForm] = useState({
    title: '',
    company: '',
    kind: 'Phone screen',
    date: isoDate(),
  });

  return (
    <form
      className={styles.newForm}
      onSubmit={(event) => {
        event.preventDefault();
        if (!form.title.trim()) return;
        create.mutate(
          { ...form, outcome: 'Open' },
          { onSuccess: (rowNumber) => onCreated(rowNumber) },
        );
      }}
    >
      <label className={styles.field}>
        <span>Title</span>
        <input
          // biome-ignore lint/a11y/noAutofocus: the form opens on an explicit click
          autoFocus
          className={styles.input}
          placeholder="e.g. First call, Salary question"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </label>
      <label className={styles.field}>
        <span>Company (empty for practice)</span>
        <input
          className={styles.input}
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
        />
      </label>
      <div className={styles.detailsGrid}>
        <label className={styles.field}>
          <span>Kind</span>
          <select
            className={styles.select}
            value={form.kind}
            onChange={(e) => setForm({ ...form, kind: e.target.value })}
          >
            {DIALOG_KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>Date</span>
          <input
            type="date"
            className={styles.input}
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
        </label>
      </div>
      <div className={styles.editorActions}>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!form.title.trim() || create.isPending}>
          Create
        </Button>
      </div>
    </form>
  );
}
