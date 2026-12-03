import { MessageSquare } from 'lucide-react';
import { type Dialog, isPractice, originalLines, outcomeTone } from '@/entities/dialog';
import { Badge } from '@/shared/ui';
import styles from './Dialogs.module.css';

/** The conversations, newest first; a click opens one on the right. */
export function DialogList({
  dialogs,
  selected,
  onSelect,
}: {
  dialogs: Dialog[];
  selected: number | null;
  onSelect: (rowNumber: number) => void;
}) {
  if (dialogs.length === 0) return <p className={styles.listEmpty}>Nothing here yet.</p>;
  return (
    <ul className={styles.list}>
      {dialogs.map((dialog) => (
        <li key={dialog.id}>
          <button
            type="button"
            className={styles.item}
            aria-current={dialog.rowNumber === selected || undefined}
            onClick={() => onSelect(dialog.rowNumber)}
          >
            <span className={styles.itemHead}>
              <strong>{dialog.company || dialog.title}</strong>
              <Badge tone={isPractice(dialog) ? 'accent' : outcomeTone(dialog.outcome)}>
                {isPractice(dialog) ? 'Practice' : dialog.outcome}
              </Badge>
            </span>
            <span className={styles.itemSub}>
              {dialog.company ? `${dialog.title} · ` : ''}
              {dialog.kind}
            </span>
            <span className={styles.itemMeta}>
              {dialog.date}
              <span>
                <MessageSquare size={12} aria-hidden /> {originalLines(dialog.messages).length}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
