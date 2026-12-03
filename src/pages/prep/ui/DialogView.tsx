import { Send } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import {
  type Dialog,
  type DialogMessage,
  newMessageId,
  originalLines,
  outcomeTone,
} from '@/entities/dialog';
import { useSaveMessages } from '@/features/dialogs/useDialogMutations';
import { Badge, Button, Segmented } from '@/shared/ui';
import { DetailsPanel } from './DetailsPanel';
import styles from './Dialogs.module.css';
import { Editor, MessageBubble } from './MessageBubble';

type ViewTab = 'dialog' | 'review' | 'details';
/** What the composer adds: a line from one side, or (in Review) a better answer or a note. */
type Pick = 'them' | 'me' | 'better' | 'note';
type Adding = { afterId: string; kind: 'note' | 'better' } | null;

/** Builds the entry the composer or an inline "+ Note" creates. */
function makeEntry(pick: Pick, text: string, review: boolean, noteSide: DialogMessage['from']) {
  const base = { id: newMessageId(), text, ...(review ? { review: true } : {}) };
  if (pick === 'better') return { ...base, from: 'me' as const, kind: 'better' as const };
  if (pick === 'note') return { ...base, from: noteSide, kind: 'note' as const };
  return { ...base, from: pick, kind: 'line' as const };
}

function Composer({
  review,
  themLabel,
  onAdd,
  noteSide,
}: {
  review: boolean;
  themLabel: string;
  noteSide: DialogMessage['from'];
  onAdd: (entry: DialogMessage) => void;
}) {
  const [pick, setPick] = useState<Pick>('them');
  const [draft, setDraft] = useState('');

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    onAdd(makeEntry(pick, text, review, noteSide));
    setDraft('');
    // Conversations alternate, so the next line usually comes from the other side.
    if (pick === 'them') setPick('me');
    else if (pick === 'me' || pick === 'better') setPick('them');
  };

  const options: { value: Pick; label: string }[] = [
    { value: 'them', label: themLabel },
    { value: 'me', label: 'Me' },
    ...(review
      ? [
          { value: 'better' as const, label: 'Better answer' },
          { value: 'note' as const, label: 'Note' },
        ]
      : []),
  ];
  const placeholder =
    pick === 'me'
      ? review
        ? 'What I could say…'
        : 'What I said…'
      : pick === 'them'
        ? review
          ? `What ${themLabel} might ask…`
          : `What ${themLabel} said…`
        : pick === 'better'
          ? 'A better answer to my last line…'
          : 'A note…';

  return (
    <>
      <form
        className={styles.composer}
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <Segmented label="Add" value={pick} onChange={setPick} options={options} />
        <textarea
          rows={2}
          value={draft}
          placeholder={placeholder}
          aria-label="New entry"
          className={styles.textarea}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <Button type="submit" variant="primary" disabled={!draft.trim()} aria-label="Add entry">
          <Send size={15} aria-hidden />
        </Button>
      </form>
      <p className={styles.hint}>
        {review
          ? 'Continue the conversation as it could have gone. Hover any entry to put a note or a better answer right after it.'
          : 'Enter sends, Shift+Enter makes a new line. The side switches after each line.'}
      </p>
    </>
  );
}

/**
 * The open conversation with three tabs:
 * Dialog (the real lines and the composer), Review (the same lines plus better answers, notes
 * and rehearsed lines) and Notes and details.
 */
export function DialogView({ dialog }: { dialog: Dialog }) {
  const save = useSaveMessages();
  const [tab, setTab] = useState<ViewTab>('dialog');
  const [adding, setAdding] = useState<Adding>(null);
  const endRef = useRef<HTMLLIElement>(null);
  const themLabel = dialog.company || (dialog.kind === 'Practice' ? 'Interviewer' : 'Them');
  const all = dialog.messages;
  const shown = tab === 'review' ? all : originalLines(all);
  const reviewCount = all.filter((m) => m.review).length;
  const count = shown.length;

  // Keep the newest entry in view, like a messenger, when an entry is appended.
  useEffect(() => {
    if (count > 0 && tab !== 'details') endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [count, tab]);

  const write = (messages: DialogMessage[]) => save.mutate({ dialog, messages });
  const append = (entry: DialogMessage) => write([...all, entry]);
  const replace = (id: string, text: string) =>
    write(all.map((m) => (m.id === id ? { ...m, text } : m)));
  const remove = (id: string) => write(all.filter((m) => m.id !== id));
  const insertAfter = (id: string, entry: DialogMessage) => {
    const index = all.findIndex((m) => m.id === id);
    write([...all.slice(0, index + 1), entry, ...all.slice(index + 1)]);
  };
  const lastSide = all.at(-1)?.from ?? 'me';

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
        onChange={(next) => {
          setTab(next);
          setAdding(null);
        }}
        options={[
          { value: 'dialog', label: 'Dialog' },
          { value: 'review', label: reviewCount ? `Review · ${reviewCount}` : 'Review' },
          { value: 'details', label: 'Notes and details' },
        ]}
      />

      {tab === 'details' ? (
        <DetailsPanel key={dialog.rowNumber} dialog={dialog} />
      ) : (
        <>
          <ol className={styles.chat}>
            {count === 0 && (
              <li className={styles.chatEmpty}>
                No lines yet. Pick who speaks below and write the first line.
              </li>
            )}
            {shown.map((entry) => (
              <Fragment key={entry.id}>
                <MessageBubble
                  entry={entry}
                  mode={tab === 'review' ? 'review' : 'original'}
                  themLabel={themLabel}
                  onEdit={(text) => replace(entry.id, text)}
                  onDelete={() => remove(entry.id)}
                  onAddAfter={(kind) => setAdding({ afterId: entry.id, kind })}
                />
                {adding?.afterId === entry.id && (
                  <li
                    className={styles.line}
                    data-from={adding.kind === 'better' ? 'me' : entry.from}
                  >
                    <Editor
                      placeholder={
                        adding.kind === 'better' ? 'How I would answer next time' : 'My note'
                      }
                      onCancel={() => setAdding(null)}
                      onSave={(text) => {
                        if (text)
                          insertAfter(entry.id, makeEntry(adding.kind, text, true, entry.from));
                        setAdding(null);
                      }}
                    />
                  </li>
                )}
              </Fragment>
            ))}
            <li ref={endRef} aria-hidden className={styles.chatEnd} />
          </ol>
          <Composer
            key={tab}
            review={tab === 'review'}
            themLabel={themLabel}
            noteSide={lastSide}
            onAdd={append}
          />
        </>
      )}
    </section>
  );
}
