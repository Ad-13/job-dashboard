import { useSearchParams } from 'react-router';

export const DOCUMENT_PARAM = 'doc';

/**
 * Opens the document reader by adding ?doc=<fileId> to the current URL, like the vacancy drawer:
 * Back closes it, and it opens on top of the drawer without closing it.
 */
export function useOpenDocument() {
  const [, setParams] = useSearchParams();
  return (fileId: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set(DOCUMENT_PARAM, fileId);
      return next;
    });
}
