import { useQuery } from '@tanstack/react-query';
import {
  applicationsQuery,
  findApplicationFor,
  useApplicationRepository,
} from '@/entities/application';
import type { Vacancy } from '@/entities/vacancy';
import { ReasonMenu } from '@/features/application-reason/ReasonMenu';
import { ApplicationStatusMenu } from '@/features/application-status/ApplicationStatusMenu';
import { StatusMenu } from '@/features/vacancy-status/StatusMenu';

/**
 * One status for the whole way of a vacancy. Before it is sent: the vacancy status
 * (New, Applying, Paused, Skipped). Once applied: the application's stage from the Applications tab
 * (Applied, HR call, Interview, Offer, Rejected + reason), changed right here in the row.
 */
export function VacancyStage({ vacancy }: { vacancy: Vacancy }) {
  const { data } = useQuery(applicationsQuery(useApplicationRepository()));
  const application =
    vacancy.status === 'applied' ? findApplicationFor(data?.items ?? [], vacancy) : undefined;

  if (!application) return <StatusMenu vacancy={vacancy} />;
  return (
    <>
      <ApplicationStatusMenu application={application} />
      <ReasonMenu application={application} />
    </>
  );
}
