import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  patchCachedVacancy,
  StaleRowError,
  useVacancyRepository,
  type Vacancy,
  vacancyKeys,
} from '@/entities/vacancy';
import { Button, useToast } from '@/shared/ui';
import styles from './VacancyNotes.module.css';

function useSaveNotes() {
  const repository = useVacancyRepository();
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ vacancy, notes }: { vacancy: Vacancy; notes: string }) =>
      repository.updateNotes(vacancy, notes),
    onMutate: async ({ vacancy, notes }) => ({
      previous: await patchCachedVacancy(queryClient, vacancy.id, { notes }),
    }),
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(vacancyKeys.list(), context.previous);
      toast.add({
        title: error instanceof StaleRowError ? 'Sheet changed' : 'Notes not saved',
        description: error.message,
      });
    },
    onSuccess: () => toast.add({ title: 'Notes saved' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: vacancyKeys.all }),
  });
}

/**
 * Free-text notes for one vacancy, saved to column R of the Vacancies tab.
 * Render with key={vacancy.id} so the draft resets when another vacancy opens.
 */
export function VacancyNotes({ vacancy }: { vacancy: Vacancy }) {
  const [draft, setDraft] = useState(vacancy.notes);
  const save = useSaveNotes();
  const changed = draft.trim() !== vacancy.notes.trim();

  return (
    <form
      className={styles.notes}
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ vacancy, notes: draft.trim() });
      }}
    >
      <label className={styles.label} htmlFor={`notes-${vacancy.id}`}>
        Notes
      </label>
      <textarea
        id={`notes-${vacancy.id}`}
        className={styles.input}
        value={draft}
        rows={3}
        placeholder="Contacts, what you wrote in the form, interview dates"
        onChange={(event) => setDraft(event.target.value)}
      />
      {changed && (
        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={() => setDraft(vacancy.notes)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>
            Save notes
          </Button>
        </div>
      )}
    </form>
  );
}
