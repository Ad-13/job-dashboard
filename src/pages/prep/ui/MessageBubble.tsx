import { Check, MessageSquarePlus, Pencil, Sparkles, StickyNote, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { DialogMessage } from '@/entities/dialog';
import { Button } from '@/shared/ui';
import styles from './Dialogs.module.css';

/**
 * `original`: the conversation as it happened; lines can be fixed or removed.
 * `review`: the same lines read-only, with Andrew's layer on top: better answers under
 * his lines and notes on any line.
 */
export type BubbleMode = 'original' | 'review';

interface Props {
  message: DialogMessage;
  mode: BubbleMode;
  /** Label of the other side, e.g. the company name. */
  themLabel: string;
  onChange: (message: DialogMessage) => void;
  onDelete: () => void;
}

/** Inline editor used for the line itself, the better answer and the note. */
function Editor({
  value,
  placeholder,
  onSave,
  onCancel,
}: {
  value: string;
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

/** Sets or clears an optional field: an empty text removes the key instead of storing "". */
function withField(message: DialogMessage, key: 'better' | 'note', value: string): DialogMessage {
  const { [key]: _old, ...rest } = message;
  return value ? { ...rest, [key]: value } : rest;
}

/**
 * One line of the conversation. The other side sits on the left, Andrew on the right,
 * like in a messenger.
 */
export function MessageBubble({ message, mode, themLabel, onChange, onDelete }: Props) {
  const [editing, setEditing] = useState<'text' | 'better' | 'note' | null>(null);
  const mine = message.from === 'me';
  const review = mode === 'review';

  const bubble =
    editing === 'text' ? (
      <Editor
        value={message.text}
        placeholder="What was said"
        onCancel={() => setEditing(null)}
        onSave={(text) => {
          if (text) onChange({ ...message, text });
          setEditing(null);
        }}
      />
    ) : (
      <div className={styles.bubble}>
        <span className={styles.speaker}>{mine ? 'Me' : themLabel}</span>
        <p className={styles.text}>{message.text}</p>
      </div>
    );

  if (!review) {
    return (
      <li className={styles.line} data-from={message.from}>
        <div className={styles.bubbleWrap}>
          {bubble}
          <div className={styles.tools}>
            <button
              type="button"
              className={styles.tool}
              onClick={() => setEditing('text')}
              aria-label="Edit line"
            >
              <Pencil size={14} aria-hidden />
            </button>
            <button
              type="button"
              className={styles.tool}
              onClick={onDelete}
              aria-label="Delete line"
            >
              <Trash2 size={14} aria-hidden />
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className={styles.line} data-from={message.from}>
      {bubble}

      {mine &&
        (editing === 'better' ? (
          <Editor
            value={message.better ?? ''}
            placeholder="How I would answer next time"
            onCancel={() => setEditing(null)}
            onSave={(better) => {
              onChange(withField(message, 'better', better));
              setEditing(null);
            }}
          />
        ) : (
          message.better && (
            <button
              type="button"
              className={styles.better}
              onClick={() => setEditing('better')}
              title="Edit the better answer"
            >
              <span className={styles.speaker}>
                <Check size={13} aria-hidden /> Better answer
              </span>
              <span className={styles.text}>{message.better}</span>
            </button>
          )
        ))}

      {editing === 'note' ? (
        <Editor
          value={message.note ?? ''}
          placeholder="My note on this line"
          onCancel={() => setEditing(null)}
          onSave={(note) => {
            onChange(withField(message, 'note', note));
            setEditing(null);
          }}
        />
      ) : (
        message.note && (
          <button
            type="button"
            className={styles.note}
            onClick={() => setEditing('note')}
            title="Edit the note"
          >
            <span className={styles.speaker}>
              <StickyNote size={13} aria-hidden /> Note
            </span>
            <span className={styles.text}>{message.note}</span>
          </button>
        )
      )}

      {editing === null && (
        <div className={styles.reviewTools}>
          {mine && !message.better && (
            <button type="button" className={styles.addTool} onClick={() => setEditing('better')}>
              <Sparkles size={14} aria-hidden /> Better answer
            </button>
          )}
          {!message.note && (
            <button type="button" className={styles.addTool} onClick={() => setEditing('note')}>
              <MessageSquarePlus size={14} aria-hidden /> Note
            </button>
          )}
        </div>
      )}
    </li>
  );
}
