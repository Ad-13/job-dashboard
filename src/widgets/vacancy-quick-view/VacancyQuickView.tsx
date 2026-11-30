import { Dialog } from '@base-ui/react/dialog';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import {
  packageCommand,
  STATUS,
  TIER,
  useVacancyRepository,
  VACANCY_STATUSES,
  VacancyDetails,
  VacancyDocuments,
  vacanciesQuery,
} from '@/entities/vacancy';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { VacancyNotes } from '@/features/vacancy-notes/VacancyNotes';
import { useChangeVacancyStatus } from '@/features/vacancy-status/useChangeVacancyStatus';
import { Badge, Segmented } from '@/shared/ui';
import styles from './VacancyQuickView.module.css';

export const PREVIEW_PARAM = 'preview';

/** Opens the quick view by adding ?preview=<id> to the current URL, keeping other params (filters). */
export function usePreviewLink() {
  const [, setParams] = useSearchParams();
  return (id: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set(PREVIEW_PARAM, id);
      return next;
    });
}

/**
 * A drawer that slides in from the right with the full vacancy, without leaving the list.
 * Driven by ?preview=<id>: Back closes it, and the state survives the last-location restore.
 * Base UI Dialog provides focus trap, Escape, scroll lock and aria wiring.
 */
export function VacancyQuickView() {
  const [params, setParams] = useSearchParams();
  const previewId = params.get(PREVIEW_PARAM);
  const { data } = useQuery({
    ...vacanciesQuery(useVacancyRepository()),
    enabled: previewId !== null,
  });
  const changeStatus = useChangeVacancyStatus();
  const vacancy = data?.items.find((v) => v.id === previewId);

  const close = () =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete(PREVIEW_PARAM);
      return next;
    });

  return (
    <Dialog.Root
      open={previewId !== null && vacancy !== undefined}
      onOpenChange={(open) => !open && close()}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup className={styles.drawer}>
          {vacancy && (
            <>
              <header className={styles.header}>
                <div>
                  <Dialog.Title className={styles.title}>{vacancy.title}</Dialog.Title>
                  <Dialog.Description className={styles.subtitle}>
                    <Badge tone={TIER[vacancy.tier].tone}>Tier {vacancy.tier}</Badge>
                    <Badge tone={STATUS[vacancy.status].tone}>{STATUS[vacancy.status].label}</Badge>
                    <span>{vacancy.company}</span>
                  </Dialog.Description>
                </div>
                <Dialog.Close className={styles.close} aria-label="Close">
                  <X size={18} aria-hidden />
                </Dialog.Close>
              </header>

              <div className={styles.actions}>
                <CopyCommandButton
                  command={packageCommand(vacancy)}
                  label="Copy package command"
                  variant="primary"
                />
                <Link className={styles.link} to={`/vacancies/${vacancy.id}`} onClick={close}>
                  Open full page
                </Link>
                {vacancy.link.startsWith('https://') && (
                  <a
                    className={styles.link}
                    href={vacancy.link}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Posting <ExternalLink size={13} aria-hidden />
                  </a>
                )}
              </div>

              <Segmented
                label="Status"
                value={vacancy.status}
                onChange={(status) => changeStatus.mutate({ vacancy, status })}
                options={VACANCY_STATUSES.map((value) => ({ value, label: STATUS[value].label }))}
              />

              <VacancyDocuments vacancy={vacancy} />
              <VacancyNotes key={vacancy.id} vacancy={vacancy} />

              <div className={styles.body}>
                <VacancyDetails vacancy={vacancy} descriptionOpen />
              </div>
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
