import type { SheetTransport } from './sheet-client';

/**
 * Google Sheets through the viewer's Claude connectors (Artifact `mcp` capability).
 * Wired up in step 0.5, after checking on the real host which Sheets tools a page
 * may call and whether writes are allowed.
 */
export function createClaudeSheetTransport(spreadsheetId: string): SheetTransport {
  const notReady = () =>
    Promise.reject(
      new Error(`Google Sheets connection for ${spreadsheetId} is not set up yet (step 0.5).`),
    );
  return { batchGet: notReady, update: notReady };
}
