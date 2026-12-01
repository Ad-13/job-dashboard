import { Menu } from '@base-ui/react/menu';
import { Check, ChevronDown } from 'lucide-react';
import { STATUS, VACANCY_STATUSES, type Vacancy } from '@/entities/vacancy';
import { cx } from '@/shared/lib/cx';
import styles from './StatusMenu.module.css';
import { useChangeVacancyStatus } from './useChangeVacancyStatus';

/**
 * The status badge is also the control: hover shows a chevron, click opens a menu
 * with every status. Replaces the separate segmented status switch.
 */
export function StatusMenu({ vacancy }: { vacancy: Vacancy }) {
  const changeStatus = useChangeVacancyStatus();
  const current = STATUS[vacancy.status];

  return (
    <Menu.Root>
      <Menu.Trigger
        className={cx(styles.trigger, styles[current.tone])}
        aria-label={`Status: ${current.label}. Change status`}
      >
        {current.label}
        <ChevronDown size={13} aria-hidden className={styles.chevron} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} align="start" className={styles.positioner}>
          <Menu.Popup className={styles.popup}>
            <Menu.RadioGroup
              value={vacancy.status}
              onValueChange={(status) => {
                if (status !== vacancy.status) changeStatus.mutate({ vacancy, status });
              }}
            >
              {VACANCY_STATUSES.map((status) => (
                <Menu.RadioItem key={status} value={status} className={styles.item}>
                  <span className={cx(styles.dot, styles[STATUS[status].tone])} aria-hidden />
                  {STATUS[status].label}
                  <Menu.RadioItemIndicator className={styles.check}>
                    <Check size={14} aria-hidden />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
