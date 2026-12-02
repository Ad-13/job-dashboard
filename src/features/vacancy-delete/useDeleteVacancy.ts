import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AppliedVacancyError,
  StaleRowError,
  useVacancyRepository,
  type Vacancy,
  vacancyKeys,
} from '@/entities/vacancy';
import type { ParsedRows } from '@/shared/api/parse-rows';
import { useToast } from '@/shared/ui';

/**
 * Deletes a vacancy row from the sheet. The row disappears from the list at once; the list is then
 * re-read, because every row below the deleted one has a new row number.
 */
export function useDeleteVacancy() {
  const repository = useVacancyRepository();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (vacancy: Vacancy) => repository.remove(vacancy),
    onMutate: async (vacancy) => {
      await queryClient.cancelQueries({ queryKey: vacancyKeys.all });
      const previous = queryClient.getQueryData<ParsedRows<Vacancy>>(vacancyKeys.list());
      queryClient.setQueryData<ParsedRows<Vacancy>>(
        vacancyKeys.list(),
        (old) => old && { ...old, items: old.items.filter((v) => v.id !== vacancy.id) },
      );
      return { previous };
    },
    onError: (error, _vacancy, context) => {
      if (context?.previous) queryClient.setQueryData(vacancyKeys.list(), context.previous);
      toast.add({
        title:
          error instanceof StaleRowError
            ? 'Sheet changed'
            : error instanceof AppliedVacancyError
              ? 'Kept'
              : 'Not deleted',
        description: error.message,
      });
    },
    onSuccess: (_data, vacancy) => {
      toast.add({ title: 'Deleted', description: `${vacancy.title} · ${vacancy.company}` });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: vacancyKeys.all }),
  });
}
