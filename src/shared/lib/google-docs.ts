/**
 * The file id in a Google Docs link (`https://docs.google.com/document/d/<id>/edit`), or null.
 * Only Docs links count: CVs and letters are Google Docs, and the reader falls back to
 * a Docs link built from this id.
 */
export function googleDocId(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'docs.google.com') return null;
  return /^\/document\/d\/([\w-]+)/.exec(parsed.pathname)?.[1] ?? null;
}

/** Ids come back through the URL (?doc=), so check the shape before using one in a link or a call. */
export const isDocId = (value: string) => /^[\w-]+$/.test(value);

export const googleDocUrl = (fileId: string) => `https://docs.google.com/document/d/${fileId}/edit`;
