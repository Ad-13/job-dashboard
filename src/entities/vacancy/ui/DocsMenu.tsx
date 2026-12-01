import { Popover } from '@base-ui/react/popover';
import { ExternalLink, FileText, Mail } from 'lucide-react';
import { Button } from '@/shared/ui';
import { packageCommand } from '../model/command';
import type { Vacancy } from '../model/vacancy';
import styles from './DocsMenu.module.css';
import { hasDocuments } from './VacancyDocuments';

const isLink = (url: string) => url.startsWith('https://');

/**
 * A "Docs" button on a vacancy row that opens a small popover with the CV and cover letter.
 * The documents open in Google Docs in a new tab: the published dashboard cannot embed
 * pages from other sites, so a link is the reliable way to show them.
 */
export function DocsMenu({ vacancy }: { vacancy: Vacancy }) {
  const docs = [
    { label: 'CV', url: vacancy.cvUrl, icon: FileText },
    { label: 'Cover letter', url: vacancy.letterUrl, icon: Mail },
  ];

  return (
    <Popover.Root>
      <Popover.Trigger
        render={<Button variant="ghost" />}
        className={hasDocuments(vacancy) ? undefined : styles.dim}
      >
        <FileText size={15} aria-hidden />
        Docs
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="end">
          <Popover.Popup className={styles.popup}>
            <Popover.Title className={styles.title}>
              {vacancy.status === 'applied' ? 'Sent documents' : 'Documents'}
            </Popover.Title>
            <ul className={styles.list}>
              {docs.map(({ label, url, icon: Icon }) => (
                <li key={label}>
                  {isLink(url) ? (
                    <a href={url} target="_blank" rel="noreferrer noopener" className={styles.link}>
                      <Icon size={15} aria-hidden />
                      {label}
                      <ExternalLink size={13} aria-hidden className={styles.external} />
                    </a>
                  ) : (
                    <span className={styles.missing}>
                      <Icon size={15} aria-hidden />
                      {label}: not generated
                    </span>
                  )}
                </li>
              ))}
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
