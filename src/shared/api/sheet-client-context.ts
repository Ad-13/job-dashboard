import { createContext, use } from 'react';
import type { SheetClient } from './sheet-client';

/** The raw sheet client, for views that show the sheet as it is (the Sheet page). */
export const SheetClientContext = createContext<SheetClient | null>(null);

export function useSheetClient(): SheetClient {
  const client = use(SheetClientContext);
  if (!client) throw new Error('SheetClientContext is missing. Wrap the app in AppProviders.');
  return client;
}
