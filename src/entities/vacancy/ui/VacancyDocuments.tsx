import { ExternalLink, FileText, Mail } from 'lucide-react';
import type { Vacancy } from '../model/vacancy';
import styles from './VacancyDocuments.module.css';

const isLink = (url: string) => url.startsWith('https://');

export function hasDocuments(vacancy: Vacancy) {
  return isLink(vacancy.cvUrl) || isLink(vacancy.letterUrl);
}

/**
 * The CV and cover letter made for this vacancy (Google Docs links from the sheet).
 * After the status becomes "applied" the same files are what was sent, so the heading says so.
 */
export function VacancyDocuments({ vacancy }: { vacancy: Vacancy }) {
  const docs = [
    { label: 'CV', url: vacancy.cvUrl, icon: FileText },
    { label: 'Cover letter', url: vacancy.letterUrl, icon: Mail },
  ];

  return (
    <section className={styles.documents} aria-label="Documents">
      <h3 className={styles.heading}>
        {vacancy.status === 'applied' ? 'Sent documents' : 'Documents'}
      </h3>
      {hasDocuments(vacancy) ? (
        <ul className={styles.list}>
          {docs.map(({ label, url, icon: Icon }) => (
            <li key={label}>
              {isLink(url) ? (
                <a className={styles.doc} href={url} target="_blank" rel="noreferrer noopener">
                  <Icon size={16} aria-hidden />
                  <span>{label}</span>
                  <ExternalLink size={13} aria-hidden className={styles.external} />
                </a>
              ) : (
                <span className={styles.missing}>
                  <Icon size={16} aria-hidden />
                  {label}: not generated
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>
          No documents yet. Copy the package command and run it in the chat.
        </p>
      )}
    </section>
  );
}
