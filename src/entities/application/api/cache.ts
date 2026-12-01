import type { QueryClient } from '@tanstack/react-query';
import type { ParsedRows } from '@/shared/api/parse-rows';
import type { Application } from '../model/application';
import { applicationKeys } from './queries';

/** Optimistic update of one application in the cached list; returns the old list for rollback. */
export async function patchCachedApplication(
  queryClient: QueryClient,
  id: string,
  patch: Partial<Application>,
): Promise<ParsedRows<Application> | undefined> {
  await queryClient.cancelQueries({ queryKey: applicationKeys.all });
  const previous = queryClient.getQueryData<ParsedRows<Application>>(applicationKeys.list());
  queryClient.setQueryData<ParsedRows<Application>>(
    applicationKeys.list(),
    (old) => old && { ...old, items: old.items.map((a) => (a.id === id ? { ...a, ...patch } : a)) },
  );
  return previous;
}
