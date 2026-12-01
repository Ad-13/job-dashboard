import { BookOpen, ExternalLink } from 'lucide-react';
import { hasDocuments, type Vacancy, vacancyDocuments } from '@/entities/vacancy';
import { DOC_ICON } from './DocsMenu';
import { useOpenDocument } from './useOpenDocument';
import styles from './VacancyDocuments.module.css';

/**
 * The CV and cover letter made for this vacancy (Google Docs links from columns P and Q).
 * Each tile reads the document inside the dashboard; the arrow opens it in Google Docs.
 * After the status becomes "applied" the same files are what was sent, so the heading says so.
 */
export function VacancyDocuments({ vacancy }: { vacancy: Vacancy }) {
  const openDocument = useOpenDocument();

  return (
    <section className={styles.documents} aria-label="Documents">
      <h3 className={styles.heading}>
        {vacancy.status === 'applied' ? 'Sent documents' : 'Documents'}
      </h3>
      {hasDocuments(vacancy) ? (
        <ul className={styles.list}>
          {vacancyDocuments(vacancy).map(({ kind, label, url, fileId }) => {
            const Icon = DOC_ICON[kind];
            if (!url) {
              return (
                <li key={kind} className={styles.missing}>
                  <Icon size={16} aria-hidden />
                  {label}: not generated
                </li>
              );
            }
            return (
              <li key={kind} className={styles.doc}>
                {fileId ? (
                  <button
                    type="button"
                    className={styles.read}
                    onClick={() => openDocument(fileId)}
                  >
                    <Icon size={16} aria-hidden />
                    <span>Read {label}</span>
                    <BookOpen size={13} aria-hidden className={styles.hintIcon} />
                  </button>
                ) : (
                  <span className={styles.read}>
                    <Icon size={16} aria-hidden />
                    {label}
                  </span>
                )}
                <a
                  className={styles.external}
                  href={url}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Open ${label} in Google Docs`}
                  title="Open in Google Docs"
                >
                  <ExternalLink size={14} aria-hidden />
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={styles.empty}>
          No documents yet. Copy the package command and run it in the chat.
        </p>
      )}
    </section>
  );
}
