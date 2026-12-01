import { queryOptions } from '@tanstack/react-query';
import type { DocumentReader } from '@/shared/api/document-reader';

export const documentKeys = {
  all: ['documents'] as const,
  byId: (fileId: string) => [...documentKeys.all, fileId] as const,
};

/**
 * One document, fetched only when someone opens it.
 * Five minutes of freshness: Ad edits CVs in Google Docs, so a cached copy must not live
 * forever, but reopening the same CV a minute later should not call Drive again.
 */
export const documentQuery = (reader: DocumentReader, fileId: string) =>
  queryOptions({
    queryKey: documentKeys.byId(fileId),
    queryFn: () => reader.read(fileId),
    staleTime: 5 * 60_000,
  });
