import { z } from 'zod';
import { getMcp, isMcpError } from './claude-runtime';
import type { SheetRow, SheetTransport } from './sheet-client';

const SERVER = 'Google Sheets';

/** A failure the UI can explain: `code` drives what we tell the user to do. */
export class SheetsError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly retryable = false,
  ) {
    super(message);
    this.name = 'SheetsError';
  }
}

/** Only transient failures are worth an automatic retry; auth and setup problems are not. */
export function isRetryableError(error: unknown): boolean {
  return !(error instanceof SheetsError) || error.retryable;
}

const FIX_BY_CODE: Record<string, string> = {
  needs_reauth: 'Google Sheets needs to be reconnected: claude.ai → Settings → Connectors.',
  server_not_connected: 'Add the Google Sheets connector in claude.ai → Settings → Connectors.',
  selection_required: 'Choose which Google Sheets connection to use in the prompt claude.ai shows.',
  not_in_manifest: 'Allow Google Sheets for this dashboard to load your data.',
  approval_required: 'Allow Google Sheets for this dashboard to load your data.',
  not_granted: 'This view cannot use connectors. Open the dashboard on claude.ai.',
  capability_disabled: 'This view cannot use connectors. Open the dashboard on claude.ai.',
  blocked_by_policy: 'Your organisation blocks this Google Sheets action.',
  server_unavailable: 'Google Sheets did not answer. Try again in a moment.',
};

function toSheetsError(error: unknown): SheetsError {
  if (!isMcpError(error))
    return new SheetsError('unknown', 'Unexpected error while talking to Google Sheets.', true);
  const fix = FIX_BY_CODE[error.code] ?? `Google Sheets error: ${error.message}`;
  return new SheetsError(error.code, fix, error.retryable === true);
}

/** The connector returns `{ range, values }`; trailing empty cells and empty rows are omitted. */
const ValuesPayload = z.object({
  values: z
    .array(z.array(z.union([z.string(), z.number(), z.boolean()]).transform(String)))
    .optional(),
});

/**
 * Google Sheets through the viewer's Claude connector.
 * The connector has no batch read, so a "batch" is several get_values calls in parallel;
 * the batching client above still guarantees one call per range per tick.
 */
export function createClaudeSheetTransport(spreadsheetId: string): SheetTransport {
  async function mcp() {
    const api = await getMcp();
    if (!api) throw new SheetsError('not_granted', FIX_BY_CODE.not_granted ?? '');
    return api;
  }

  async function read(range: string): Promise<SheetRow[]> {
    const api = await mcp();
    try {
      // cache: false — TanStack Query owns caching; a second cache would serve stale rows.
      const result = await api.callTool(
        SERVER,
        'get_values',
        { spreadsheetId, range },
        { cache: false },
      );
      return ValuesPayload.parse(result.payload).values ?? [];
    } catch (error) {
      // A tab that does not exist yet (e.g. "Vacancies" before the first /job-digest) has no rows.
      if (
        isMcpError(error) &&
        error.code === 'tool_error' &&
        /unable to parse range/i.test(error.message)
      ) {
        return [];
      }
      throw error instanceof z.ZodError
        ? new SheetsError('bad_payload', 'Google Sheets answered in an unexpected format.')
        : toSheetsError(error);
    }
  }

  return {
    async batchGet(ranges) {
      const rows = await Promise.all(ranges.map(read));
      return Object.fromEntries(ranges.map((range, i) => [range, rows[i] ?? []]));
    },
    async update(range, rows) {
      const api = await mcp();
      try {
        await api.callTool(
          SERVER,
          'update_values',
          { spreadsheetId, range, values: rows },
          { cache: false },
        );
      } catch (error) {
        throw toSheetsError(error);
      }
    },
  };
}
