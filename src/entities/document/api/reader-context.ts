import { createContext, use } from 'react';
import type { DocumentReader } from '@/shared/api/document-reader';

export const DocumentReaderContext = createContext<DocumentReader | null>(null);

export function useDocumentReader(): DocumentReader {
  const reader = use(DocumentReaderContext);
  if (!reader) throw new Error('DocumentReaderContext is missing. Wrap the app in AppProviders.');
  return reader;
}
