import { Popover } from '@base-ui/react/popover';
import { BookOpen, ExternalLink, FileText, Mail } from 'lucide-react';
import { useState } from 'react';
import { hasDocuments, packageCommand, type Vacancy, vacancyDocuments } from '@/entities/vacancy';
import { Button } from '@/shared/ui';
import styles from './DocsMenu.module.css';
import { useOpenDocument } from './useOpenDocument';

export const DOC_ICON = { cv: FileText, letter: Mail } as const;

/**
 * A "Docs" button on a vacancy row. The popover lists the CV and cover letter:
 * the name reads the document inside the dashboard, the arrow opens it in Google Docs.
 */
export function DocsMenu({ vacancy }: { vacancy: Vacancy }) {
  const [open, setOpen] = useState(false);
  const openDocument = useOpenDocument();
  const docs = vacancyDocuments(vacancy);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        render={<Button variant="ghost" />}
        className={hasDocuments(vacancy) ? undefined : styles.dim}
      >
        <FileText size={15} aria-hidden />
        Docs
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="end" className={styles.positioner}>
          <Popover.Popup className={styles.popup}>
            <Popover.Title className={styles.title}>
              {vacancy.status === 'applied' ? 'Sent documents' : 'Documents'}
            </Popover.Title>
            <ul className={styles.list}>
              {docs.map(({ kind, label, url, fileId }) => {
                const Icon = DOC_ICON[kind];
                if (!url) {
                  return (
                    <li key={kind} className={styles.missing}>
                      <Icon size={15} aria-hidden />
                      {label}: not generated
                    </li>
                  );
                }
                return (
                  <li key={kind} className={styles.item}>
                    {fileId ? (
                      <button
                        type="button"
                        className={styles.read}
                        onClick={() => {
                          setOpen(false);
                          openDocument(fileId);
                        }}
                      >
                        <Icon size={15} aria-hidden />
                        Read {label}
                        <BookOpen size={13} aria-hidden className={styles.hintIcon} />
                      </button>
                    ) : (
                      <span className={styles.read}>
                        <Icon size={15} aria-hidden />
                        {label}
                      </span>
                    )}
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={styles.external}
                      aria-label={`Open ${label} in Google Docs`}
                      title="Open in Google Docs"
                    >
                      <ExternalLink size={14} aria-hidden />
                    </a>
                  </li>
                );
              })}
            </ul>
            {!hasDocuments(vacancy) && (
              <p className={styles.hint}>
                Run <code>{packageCommand(vacancy)}</code> in the chat to generate them.
              </p>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
