import type { QueryClient } from '@tanstack/react-query';
import type { ParsedRows } from '@/shared/api/parse-rows';
import type { Vacancy } from '../model/vacancy';
import { vacancyKeys } from './queries';

/**
 * Optimistic update of one vacancy in the cached list.
 * Returns the previous list so a failed write can put it back.
 */
export async function patchCachedVacancy(
  queryClient: QueryClient,
  id: string,
  patch: Partial<Vacancy>,
): Promise<ParsedRows<Vacancy> | undefined> {
  await queryClient.cancelQueries({ queryKey: vacancyKeys.all });
  const previous = queryClient.getQueryData<ParsedRows<Vacancy>>(vacancyKeys.list());
  queryClient.setQueryData<ParsedRows<Vacancy>>(
    vacancyKeys.list(),
    (old) => old && { ...old, items: old.items.map((v) => (v.id === id ? { ...v, ...patch } : v)) },
  );
  return previous;
}
