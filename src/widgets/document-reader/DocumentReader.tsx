import { Dialog } from '@base-ui/react/dialog';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, RefreshCw, X } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { DocumentView, documentQuery, useDocumentReader } from '@/entities/document';
import { DOCUMENT_PARAM } from '@/features/vacancy-documents';
import { cx } from '@/shared/lib/cx';
import { googleDocUrl, isDocId } from '@/shared/lib/google-docs';
import styles from './DocumentReader.module.css';

const timeLabel = (ms: number) =>
  new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/**
 * Read-only CV / cover letter inside the dashboard, driven by ?doc=<fileId>.
 * The text comes from the Google Drive connector as markdown; the Google Docs link stays
 * as the way to edit, and as the fallback when Drive refuses or is not connected.
 */
export function DocumentReader() {
  const [params, setParams] = useSearchParams();
  const raw = params.get(DOCUMENT_PARAM);
  const fileId = raw !== null && isDocId(raw) ? raw : null;
  const query = useQuery({
    ...documentQuery(useDocumentReader(), fileId ?? ''),
    enabled: fileId !== null,
  });

  const close = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete(DOCUMENT_PARAM);
      return next;
    });

  const docsUrl = query.data?.url.startsWith('https://')
    ? query.data.url
    : fileId && googleDocUrl(fileId);

  return (
    <Dialog.Root open={fileId !== null} onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup className={styles.popup}>
          <header className={styles.header}>
            <div className={styles.heading}>
              <Dialog.Title className={styles.title}>
                {query.data?.title || 'Document'}
              </Dialog.Title>
              <Dialog.Description className={styles.subtitle}>
                Read-only copy from Google Drive
                {query.data && ` · loaded ${timeLabel(query.dataUpdatedAt)}`}
              </Dialog.Description>
            </div>
            <div className={styles.tools}>
              <button
                type="button"
                className={styles.icon}
                onClick={() => query.refetch()}
                disabled={query.isFetching}
                aria-label="Reload document"
                title="Reload from Google Drive"
              >
                <RefreshCw
                  size={16}
                  aria-hidden
                  className={cx(query.isFetching && styles.spinning)}
                />
              </button>
              {docsUrl && (
                <a className={styles.open} href={docsUrl} target="_blank" rel="noreferrer noopener">
                  Open in Google Docs <ExternalLink size={13} aria-hidden />
                </a>
              )}
              <Dialog.Close className={styles.icon} aria-label="Close">
                <X size={18} aria-hidden />
              </Dialog.Close>
            </div>
          </header>

          <div className={styles.body}>
            {query.error && (
              <div role="alert" className={styles.error}>
                <strong>Could not load the document.</strong> {query.error.message}
              </div>
            )}
            {query.data ? (
              <DocumentView markdown={query.data.markdown} />
            ) : (
              !query.error && (
                <p role="status" className={styles.loading}>
                  Loading the document…
                </p>
              )
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
