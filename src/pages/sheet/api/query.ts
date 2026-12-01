import { queryOptions } from '@tanstack/react-query';
import type { SheetClient } from '@/shared/api/sheet-client';
import { blockRange, buildGrid, SHEET_VIEW, type SheetTab } from '../model/grid';

export const sheetKeys = {
  all: ['sheet'] as const,
  tab: (tab: SheetTab) => [...sheetKeys.all, tab] as const,
};

/**
 * One tab of the sheet as a raw grid. The blocks are read in the same tick, so the
 * batching client sends them as one batch (two get_values calls in parallel for Vacancies).
 */
export const sheetGridQuery = (client: SheetClient, tab: SheetTab) =>
  queryOptions({
    queryKey: sheetKeys.tab(tab),
    queryFn: async () => {
      const view = SHEET_VIEW[tab];
      const parts = await Promise.all(
        view.blocks.map(async (block) => ({
          ...block,
          rows: await client.read(blockRange(view.tab, block)),
        })),
      );
      return buildGrid(parts);
    },
  });
