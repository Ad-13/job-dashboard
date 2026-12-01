import { z } from 'zod';
import { getMcp } from './claude-runtime';
import { ConnectorError, notGrantedError, toConnectorError } from './connector-error';

/** A Google Doc as markdown text. Read-only: the dashboard never writes documents. */
export interface DocumentText {
  title: string;
  markdown: string;
  /** The Google Docs link Drive reports for the file ('' if none). */
  url: string;
}

export interface DocumentReader {
  read(fileId: string): Promise<DocumentText>;
}

const DRIVE = { service: 'Google Drive', purpose: 'read your CVs and letters' } as const;

/** `read_file_content` answers `{ title, fileContent, viewUrl }`; fileContent is markdown. */
const FilePayload = z.object({
  title: z.string().default(''),
  fileContent: z.string(),
  viewUrl: z.string().default(''),
});

/**
 * Google Docs through the viewer's Google Drive connector. One call per document;
 * there is no list view that needs many documents at once, so no batching here.
 */
export function createClaudeDocumentReader(): DocumentReader {
  return {
    async read(fileId) {
      const api = await getMcp();
      if (!api) throw notGrantedError();
      let payload: unknown;
      try {
        // cache: false — TanStack Query owns caching, as in the sheet transport.
        ({ payload } = await api.callTool(
          DRIVE.service,
          'read_file_content',
          { fileId },
          { cache: false },
        ));
      } catch (error) {
        throw toConnectorError(DRIVE, error);
      }
      const parsed = FilePayload.safeParse(payload);
      if (!parsed.success) {
        throw new ConnectorError('bad_payload', 'Google Drive answered in an unexpected format.');
      }
      const { title, fileContent, viewUrl } = parsed.data;
      return { title, markdown: fileContent, url: viewUrl };
    },
  };
}

/** In-memory documents for `npm run dev`, Vitest and Playwright. Unknown ids fail like Drive does. */
export function createFakeDocumentReader(
  documents: Record<string, DocumentText>,
  options: { latencyMs?: number } = {},
): DocumentReader {
  return {
    async read(fileId) {
      await new Promise((resolve) => setTimeout(resolve, options.latencyMs ?? 0));
      const document = documents[fileId];
      if (!document) throw new ConnectorError('tool_error', 'Google Drive: file not found.');
      return document;
    },
  };
}
