import { Check, MessageSquarePlus, Pencil, Sparkles, StickyNote, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { DialogMessage } from '@/entities/dialog';
import { Button } from '@/shared/ui';
import styles from './Dialogs.module.css';
import { NoteMarkdown } from './NoteMarkdown';

/**
 * `original`: the conversation as it happened; real lines can be fixed or removed.
 * `review`: real lines are read-only; everything Andrew adds (better answers, notes,
 * rehearsed lines) can be edited, removed, and new entries can be inserted after any entry.
 */
export type BubbleMode = 'original' | 'review';

/** Inline editor for a new entry or for an existing one. */
export function Editor({
  value = '',
  placeholder,
  onSave,
  onCancel,
}: {
  value?: string;
  placeholder: string;
  onSave: (text: string) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(value);
  return (
    <form
      className={styles.editor}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(text.trim());
      }}
    >
      <textarea
        // biome-ignore lint/a11y/noAutofocus: the editor opens on an explicit click, focus belongs here
        autoFocus
        rows={3}
        value={text}
        placeholder={placeholder}
        aria-label={placeholder}
        className={styles.textarea}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onCancel();
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onSave(text.trim());
        }}
      />
      <div className={styles.editorActions}>
        <span className={styles.hint}>Cmd+Enter saves, Esc cancels</span>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save
        </Button>
      </div>
    </form>
  );
}

interface Props {
  entry: DialogMessage;
  mode: BubbleMode;
  /** Label of the other side, e.g. the company name. */
  themLabel: string;
  onEdit: (text: string) => void;
  onDelete: () => void;
  /** Review mode: open an editor for a new note or better answer right after this entry. */
  onAddAfter?: (kind: 'note' | 'better') => void;
}

const PLACEHOLDER: Record<DialogMessage['kind'], string> = {
  line: 'What was said',
  better: 'How I would answer next time',
  note: 'My note',
};

/**
 * One entry of the conversation. The other side sits on the left, Andrew on the right, like in
 * a messenger. Better answers are green, notes yellow; rehearsed lines have a dashed outline.
 * The tools appear on hover (always visible on touch screens).
 */
export function MessageBubble({ entry, mode, themLabel, onEdit, onDelete, onAddAfter }: Props) {
  const [editing, setEditing] = useState(false);
  const review = mode === 'review';
  const mine = entry.from === 'me';
  // Real lines are fixed in the Dialog view only; the review layer is edited in Review.
  const editable = review ? Boolean(entry.review) : true;

  const speaker =
    entry.kind === 'better' ? (
      <>
        <Check size={13} aria-hidden /> Better answer
      </>
    ) : entry.kind === 'note' ? (
      <>
        <StickyNote size={13} aria-hidden /> Note
      </>
    ) : (
      <>
        {mine ? 'Me' : themLabel}
        {entry.review && ' · rehearsal'}
      </>
    );

  const boxClass =
    entry.kind === 'better' ? styles.better : entry.kind === 'note' ? styles.note : styles.bubble;

  return (
    <li className={styles.line} data-from={entry.from} data-kind={entry.kind}>
      <div className={styles.bubbleWrap}>
        {editing ? (
          <Editor
            value={entry.text}
            placeholder={PLACEHOLDER[entry.kind]}
            onCancel={() => setEditing(false)}
            onSave={(text) => {
              if (text) onEdit(text);
              setEditing(false);
            }}
          />
        ) : (
          <div className={boxClass} data-rehearsal={entry.kind === 'line' && entry.review}>
            <span className={styles.speaker}>{speaker}</span>
            <div className={styles.text}>
              <NoteMarkdown>{entry.text}</NoteMarkdown>
            </div>
          </div>
        )}
        {!editing && (
          <div className={styles.tools}>
            {review && onAddAfter && (
              <button type="button" className={styles.tool} onClick={() => onAddAfter('note')}>
                <MessageSquarePlus size={14} aria-hidden /> Note
              </button>
            )}
            {review && onAddAfter && mine && entry.kind === 'line' && (
              <button type="button" className={styles.tool} onClick={() => onAddAfter('better')}>
                <Sparkles size={14} aria-hidden /> Better answer
              </button>
            )}
            {editable && (
              <>
                <button
                  type="button"
                  className={styles.tool}
                  onClick={() => setEditing(true)}
                  aria-label="Edit"
                >
                  <Pencil size={14} aria-hidden />
                </button>
                <button
                  type="button"
                  className={styles.tool}
                  onClick={onDelete}
                  aria-label="Delete"
                >
                  <Trash2 size={14} aria-hidden />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
