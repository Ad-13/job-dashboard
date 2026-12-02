import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  type Application,
  applicationKeys,
  patchCachedApplication,
  useApplicationRepository,
} from '@/entities/application';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { useToast } from '@/shared/ui';

/** Writes how the application was sent (column R). Optimistic, like the status. */
export function useChangeChannel() {
  const repository = useApplicationRepository();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ application, channel }: { application: Application; channel: string }) =>
      repository.updateChannel(application, channel),
    onMutate: async ({ application, channel }) => ({
      previous: await patchCachedApplication(queryClient, application.id, { channel }),
    }),
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(applicationKeys.list(), context.previous);
      toast.add({
        title: error instanceof StaleRowError ? 'Sheet changed' : 'Channel not saved',
        description: error.message,
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}
