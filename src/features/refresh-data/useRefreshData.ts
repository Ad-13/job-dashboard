import { useIsFetching, useQueryClient } from '@tanstack/react-query';

/**
 * Re-reads every sheet the open pages use. Marking all queries stale refetches the
 * active ones; the batching sheet client merges them into one request per range.
 * Use after editing the Google Sheet by hand.
 */
export function useRefreshData() {
  const queryClient = useQueryClient();
  const isRefreshing = useIsFetching() > 0;
  return { isRefreshing, refresh: () => queryClient.invalidateQueries() };
}
