import { z } from 'zod';
import { SHEET_TAB_IDS } from '@/shared/config/sheet';
import { getMcp, isMcpError } from './claude-runtime';
import { ConnectorError, notGrantedError, toConnectorError } from './connector-error';
import type { SheetRow, SheetTransport } from './sheet-client';

const SHEETS = { service: 'Google Sheets', purpose: 'load your data' } as const;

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
    if (!api) throw notGrantedError();
    return api;
  }

  async function read(range: string): Promise<SheetRow[]> {
    const api = await mcp();
    try {
      // cache: false — TanStack Query owns caching; a second cache would serve stale rows.
      const result = await api.callTool(
        SHEETS.service,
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
        ? new ConnectorError('bad_payload', 'Google Sheets answered in an unexpected format.')
        : toConnectorError(SHEETS, error);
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
          SHEETS.service,
          'update_values',
          { spreadsheetId, range, values: rows },
          { cache: false },
        );
      } catch (error) {
        throw toConnectorError(SHEETS, error);
      }
    },
    async deleteRow(tab, rowNumber) {
      const sheetId = SHEET_TAB_IDS[tab];
      if (sheetId === undefined) throw new Error(`Unknown tab "${tab}"`);
      const api = await mcp();
      try {
        // update_values cannot remove a row; deleteDimension shifts the rows below up, like in the UI.
        await api.callTool(
          SHEETS.service,
          'update_spreadsheet',
          {
            spreadsheetId,
            requests: [
              {
                deleteDimension: {
                  range: {
                    sheetId,
                    dimension: 'ROWS',
                    startIndex: rowNumber - 1,
                    endIndex: rowNumber,
                  },
                },
              },
            ],
          },
          { cache: false },
        );
      } catch (error) {
        throw toConnectorError(SHEETS, error);
      }
    },
  };
}
