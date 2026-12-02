/** A row as the Sheets API returns it: formatted cell values, trailing empty cells omitted. */
export type SheetRow = readonly string[];

/** The transport talks to Google Sheets (through Claude connectors) or to sample data. */
export interface SheetTransport {
  batchGet(ranges: readonly string[]): Promise<Record<string, SheetRow[]>>;
  update(range: string, rows: SheetRow[]): Promise<void>;
  /** Removes one whole row (1-based) from a tab; the rows below move up. */
  deleteRow(tab: string, rowNumber: number): Promise<void>;
}

export interface SheetClient {
  read(range: string): Promise<SheetRow[]>;
  update(range: string, rows: SheetRow[]): Promise<void>;
  deleteRow(tab: string, rowNumber: number): Promise<void>;
}

/**
 * Collects every read requested in the same tick into ONE batchGet call.
 * A page that needs vacancies and applications therefore costs one round trip,
 * not one per repository (the same idea as DataLoader, avoiding N+1 calls).
 */
export function createBatchingSheetClient(transport: SheetTransport): SheetClient {
  let pending: Map<string, Array<(rows: SheetRow[]) => void>> | null = null;
  let failures: Array<(error: unknown) => void> = [];

  function flush() {
    const batch = pending;
    const rejectAll = failures;
    pending = null;
    failures = [];
    if (!batch) return;

    transport.batchGet([...batch.keys()]).then(
      (result) => {
        for (const [range, resolvers] of batch) {
          for (const resolve of resolvers) resolve(result[range] ?? []);
        }
      },
      (error: unknown) => {
        for (const reject of rejectAll) reject(error);
      },
    );
  }

  return {
    read(range) {
      return new Promise<SheetRow[]>((resolve, reject) => {
        if (!pending) {
          pending = new Map();
          queueMicrotask(flush);
        }
        const resolvers = pending.get(range) ?? [];
        resolvers.push(resolve);
        pending.set(range, resolvers);
        failures.push(reject);
      });
    },
    update: (range, rows) => transport.update(range, rows),
    deleteRow: (tab, rowNumber) => transport.deleteRow(tab, rowNumber),
  };
}
