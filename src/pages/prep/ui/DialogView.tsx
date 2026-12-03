import { Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  DIALOG_KINDS,
  DIALOG_OUTCOMES,
  type Dialog,
  type DialogMessage,
  newMessageId,
  outcomeTone,
} from '@/entities/dialog';
import { useSaveMessages, useUpdateDialogMeta } from '@/features/dialogs/useDialogMutations';
import { Badge, Button, Segmented } from '@/shared/ui';
import styles from './Dialogs.module.css';
import { MessageBubble } from './MessageBubble';

type Side = DialogMessage['from'];
type ViewTab = 'dialog' | 'review' | 'details';

/**
 * The "Details" tab: everything about the conversation that is not a line of it.
 * Kept on its own tab so the chat starts right under the header.
 */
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
        <span>Notes: what I learned, what to prepare</span>
        <textarea
          rows={8}
          className={styles.textarea}
          value={meta.notes}
          onChange={(e) => set({ notes: e.target.value })}
        />
      </label>
      <div className={styles.editorActions}>
        <Button variant="ghost" onClick={onDone}>
          Back to the dialog
        </Button>
        <Button type="submit" variant="primary" disabled={update.isPending}>
          Save
        </Button>
      </div>
    </form>
  );
}

/**
 * The open conversation with three tabs:
 * Dialog (the original lines and the composer), Review (better answers and notes on top
 * of the same lines) and Details (kind, outcome, tags, notes).
 */
export function DialogView({ dialog }: { dialog: Dialog }) {
  const save = useSaveMessages();
  const [tab, setTab] = useState<ViewTab>('dialog');
  const [side, setSide] = useState<Side>('them');
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLLIElement>(null);
  const themLabel = dialog.company || (dialog.kind === 'Practice' ? 'Interviewer' : 'Them');
  const count = dialog.messages.length;
  const reviewCount = dialog.messages.filter((m) => m.better || m.note).length;

  // Keep the newest line in view, like a messenger. Runs when the number of lines changes.
  useEffect(() => {
    if (count > 0 && tab === 'dialog') endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [count, tab]);

  const write = (messages: DialogMessage[]) => save.mutate({ dialog, messages });

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    write([...dialog.messages, { id: newMessageId(), from: side, text }]);
    setDraft('');
    // Conversations alternate, so the next line is usually from the other side.
    setSide(side === 'them' ? 'me' : 'them');
  };

  return (
    <section className={styles.view} aria-label={`Conversation: ${dialog.title}`}>
      <header className={styles.viewHead}>
        <div>
          <h2 className={styles.viewTitle}>{dialog.title}</h2>
          <p className={styles.viewSub}>
            {[dialog.company, dialog.kind, dialog.date].filter(Boolean).join(' · ')}
          </p>
        </div>
        <ul className={styles.tags} aria-label="Outcome and tags">
          <li>
            <Badge tone={outcomeTone(dialog.outcome)}>{dialog.outcome}</Badge>
          </li>
          {dialog.tags.map((tag) => (
            <li key={tag}>
              <Badge tone="note">{tag}</Badge>
            </li>
          ))}
        </ul>
      </header>

      <Segmented
        label="View"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'dialog', label: 'Dialog' },
          { value: 'review', label: reviewCount ? `Review · ${reviewCount}` : 'Review' },
          { value: 'details', label: 'Notes and details' },
        ]}
      />

      {tab === 'details' ? (
        <DetailsForm key={dialog.rowNumber} dialog={dialog} onDone={() => setTab('dialog')} />
      ) : (
        <>
          {tab === 'review' && (
            <p className={styles.hint}>
              The lines stay as they were said. Add how you would answer next time under your lines,
              and a note on any line.
            </p>
          )}
          <ol className={styles.chat}>
            {count === 0 && (
              <li className={styles.chatEmpty}>
                No lines yet. Pick who speaks below and write the first line.
              </li>
            )}
            {dialog.messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                mode={tab === 'review' ? 'review' : 'original'}
                themLabel={themLabel}
                onChange={(next) => write(dialog.messages.map((m, i) => (i === index ? next : m)))}
                onDelete={() => write(dialog.messages.filter((_, i) => i !== index))}
              />
            ))}
            <li ref={endRef} aria-hidden className={styles.chatEnd} />
          </ol>
        </>
      )}

      {tab === 'dialog' && (
        <>
          <form
            className={styles.composer}
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <Segmented
              label="Who speaks"
              value={side}
              onChange={setSide}
              options={[
                { value: 'them', label: themLabel },
                { value: 'me', label: 'Me' },
              ]}
            />
            <textarea
              rows={2}
              value={draft}
              placeholder={side === 'me' ? 'What I said…' : `What ${themLabel} said…`}
              aria-label="New line"
              className={styles.textarea}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <Button type="submit" variant="primary" disabled={!draft.trim()} aria-label="Send line">
              <Send size={15} aria-hidden />
            </Button>
          </form>
          <p className={styles.hint}>
            Enter sends, Shift+Enter makes a new line. The side switches after each line.
          </p>
        </>
      )}
    </section>
  );
}
