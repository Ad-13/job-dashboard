import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  patchCachedVacancy,
  StaleRowError,
  useVacancyRepository,
  type Vacancy,
  vacancyKeys,
} from '@/entities/vacancy';
import { useToast } from '@/shared/ui';

/** Stars or unstars a vacancy (column W). Optimistic, like the status change. */
export function useToggleStar() {
  const repository = useVacancyRepository();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ vacancy, starred }: { vacancy: Vacancy; starred: boolean }) =>
      repository.updateStarred(vacancy, starred),
    onMutate: async ({ vacancy, starred }) => ({
      previous: await patchCachedVacancy(queryClient, vacancy.id, { starred }),
    }),
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(vacancyKeys.list(), context.previous);
      toast.add({
        title: error instanceof StaleRowError ? 'Sheet changed' : 'Star not saved',
        description: error.message,
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: vacancyKeys.all }),
  });
}
