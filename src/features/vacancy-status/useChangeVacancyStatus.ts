import { useMutation, useQueryClient } from '@tanstack/react-query';
import { applicationKeys, useApplicationRepository } from '@/entities/application';
import {
  patchCachedVacancy,
  STATUS,
  StaleRowError,
  useVacancyRepository,
  type Vacancy,
  type VacancyStatus,
  vacancyKeys,
} from '@/entities/vacancy';
import { isoDate } from '@/shared/lib/dates';
import { useToast } from '@/shared/ui';

/**
 * Changes a vacancy's status in the sheet.
 * Optimistic: the UI updates at once, the write follows; on failure the old list is restored
 * and the toast says why. After success or failure the list is re-read from the sheet.
 */
export function useChangeVacancyStatus() {
  const repository = useVacancyRepository();
  const applications = useApplicationRepository();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async ({ vacancy, status }: { vacancy: Vacancy; status: VacancyStatus }) => {
      await repository.updateStatus(vacancy, status);
      if (status !== 'applied') return { added: false };
      // "Applied" ends the vacancy's life here and starts the application's: HR call, interview, offer
      // or rejected with a reason are tracked in the Applications tab. Skipped if already there.
      const added = await applications.create({
        dateApplied: vacancy.appliedOn || isoDate(),
        company: vacancy.company,
        role: vacancy.title,
        location: vacancy.location,
        source: vacancy.source,
        postingDate: /^\d{4}-\d{2}-\d{2}$/.test(vacancy.posted) ? vacancy.posted : '',
        link: vacancy.link,
        cvUrl: vacancy.cvUrl,
        letterUrl: vacancy.letterUrl,
        salary: vacancy.salary,
        companyUrl: vacancy.companyUrl,
      });
      return { added };
    },
    onMutate: async ({ vacancy, status }) => ({
      previous: await patchCachedVacancy(queryClient, vacancy.id, {
        status,
        appliedOn: status === 'applied' ? vacancy.appliedOn || isoDate() : '',
      }),
    }),
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(vacancyKeys.list(), context.previous);
      toast.add({
        title: error instanceof StaleRowError ? 'Sheet changed' : 'Status not saved',
        description: error.message,
      });
    },
    onSuccess: ({ added }, { vacancy, status }) => {
      toast.add({
        title: `Marked as ${STATUS[status].label.toLowerCase()}`,
        description: added ? `${vacancy.company} · added to Applications` : vacancy.company,
      });
    },
    onSettled: (data) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: vacancyKeys.all }),
        data?.added && queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
      ]),
  });
}
