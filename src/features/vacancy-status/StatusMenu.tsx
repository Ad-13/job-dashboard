import { VACANCY_STATUS_OPTIONS, type Vacancy } from '@/entities/vacancy';
import { StatusPill } from '@/shared/ui';
import { useChangeVacancyStatus } from './useChangeVacancyStatus';

/** A vacancy's status pill wired to the sheet (column N). */
export function StatusMenu({ vacancy }: { vacancy: Vacancy }) {
  const changeStatus = useChangeVacancyStatus();
  return (
    <StatusPill
      value={vacancy.status}
      options={VACANCY_STATUS_OPTIONS}
      onChange={(status) => changeStatus.mutate({ vacancy, status })}
    />
  );
}
