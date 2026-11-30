import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  STATUS,
  StaleRowError,
  useVacancyRepository,
  type Vacancy,
  type VacancyStatus,
  vacancyKeys,
} from '@/entities/vacancy';
import type { ParsedRows } from '@/shared/api/parse-rows';
import { useToast } from '@/shared/ui';

/**
 * Changes a vacancy's status in the sheet.
 * Optimistic: the UI updates at once, the write follows; on failure the old list is restored
 * and the toast says why. After success or failure the list is re-read from the sheet.
 */
export function useChangeVacancyStatus() {
  const repository = useVacancyRepository();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ vacancy, status }: { vacancy: Vacancy; status: VacancyStatus }) =>
      repository.updateStatus(vacancy, status),
    onMutate: async ({ vacancy, status }) => {
      await queryClient.cancelQueries({ queryKey: vacancyKeys.all });
      const previous = queryClient.getQueryData<ParsedRows<Vacancy>>(vacancyKeys.list());
      queryClient.setQueryData<ParsedRows<Vacancy>>(
        vacancyKeys.list(),
        (old) =>
          old && {
            ...old,
            items: old.items.map((v) => (v.id === vacancy.id ? { ...v, status } : v)),
          },
      );
      return { previous };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(vacancyKeys.list(), context.previous);
      toast.add({
        title: error instanceof StaleRowError ? 'Sheet changed' : 'Status not saved',
        description: error.message,
      });
    },
    onSuccess: (_data, { vacancy, status }) => {
      toast.add({
        title: `Marked as ${STATUS[status].label.toLowerCase()}`,
        description: vacancy.company,
      });
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: vacancyKeys.all }),
  });
}
