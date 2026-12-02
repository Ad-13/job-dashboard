import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  type Application,
  applicationKeys,
  patchCachedApplication,
  useApplicationRepository,
} from '@/entities/application';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { useToast } from '@/shared/ui';

/** Writes why an application ended (column Q). Optimistic, like the status. */
export function useChangeReason() {
  const repository = useApplicationRepository();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ application, reason }: { application: Application; reason: string }) =>
      repository.updateReason(application, reason),
    onMutate: async ({ application, reason }) => ({
      previous: await patchCachedApplication(queryClient, application.id, { reason }),
    }),
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(applicationKeys.list(), context.previous);
      toast.add({
        title: error instanceof StaleRowError ? 'Sheet changed' : 'Reason not saved',
        description: error.message,
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}
