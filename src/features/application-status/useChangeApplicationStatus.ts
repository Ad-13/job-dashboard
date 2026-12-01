import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  type Application,
  applicationKeys,
  patchCachedApplication,
  useApplicationRepository,
} from '@/entities/application';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { useToast } from '@/shared/ui';

/** Same flow as the vacancy status: optimistic, toast on result, re-read the sheet afterwards. */
export function useChangeApplicationStatus() {
  const repository = useApplicationRepository();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ application, status }: { application: Application; status: string }) =>
      repository.updateStatus(application, status),
    onMutate: async ({ application, status }) => ({
      previous: await patchCachedApplication(queryClient, application.id, { status }),
    }),
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(applicationKeys.list(), context.previous);
      toast.add({
        title: error instanceof StaleRowError ? 'Sheet changed' : 'Status not saved',
        description: error.message,
      });
    },
    onSuccess: (_data, { application, status }) => {
      toast.add({ title: `Marked as ${status}`, description: application.company });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}
