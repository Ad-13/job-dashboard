import { useSuspenseQuery } from '@tanstack/react-query';
import { applicationsQuery, useApplicationRepository } from '@/entities/application';
import { useVacancyRepository, vacanciesQuery } from '@/entities/vacancy';

export function TodayPage() {
  const { data: vacancies } = useSuspenseQuery(vacanciesQuery(useVacancyRepository()));
  const { data: applications } = useSuspenseQuery(applicationsQuery(useApplicationRepository()));

  const strongMatches = vacancies.items.filter((v) => v.tier === 'A' && v.status === 'new');

  return (
    <>
      <h1>Today</h1>
      <p>
        {strongMatches.length} strong matches to apply to · {applications.items.length} applications
        sent
      </p>
    </>
  );
}
