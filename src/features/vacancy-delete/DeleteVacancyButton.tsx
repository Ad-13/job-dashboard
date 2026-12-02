import { AlertDialog } from '@base-ui/react/alert-dialog';
import { Trash2 } from 'lucide-react';
import type { Vacancy } from '@/entities/vacancy';
import { Button } from '@/shared/ui';
import styles from './DeleteVacancyButton.module.css';
import { useDeleteVacancy } from './useDeleteVacancy';

/**
 * Deletes the row from the Google Sheet after a confirmation. Not offered for applied vacancies:
 * they count for the weekly goal and analytics. "Skipped" stays as the soft, undoable option.
 */
export function DeleteVacancyButton({ vacancy }: { vacancy: Vacancy }) {
  const remove = useDeleteVacancy();
  if (vacancy.status === 'applied') return null;

  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger
        render={
          <Button variant="ghost" aria-label={`Delete ${vacancy.title}`} title="Delete">
            <Trash2 size={15} aria-hidden />
          </Button>
        }
      />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={styles.backdrop} />
        <AlertDialog.Popup className={styles.popup}>
          <AlertDialog.Title className={styles.title}>Delete this vacancy?</AlertDialog.Title>
          <AlertDialog.Description className={styles.text}>
            {vacancy.title} at {vacancy.company} will be removed from the sheet. This cannot be
            undone. Use Skip if you might want it back.
          </AlertDialog.Description>
          <div className={styles.actions}>
            <AlertDialog.Close render={<Button variant="secondary">Cancel</Button>} />
            <AlertDialog.Close
              render={
                <Button
                  variant="primary"
                  className={styles.danger}
                  onClick={() => remove.mutate(vacancy)}
                >
                  Delete
                </Button>
              }
            />
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
