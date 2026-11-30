import { queryOptions } from '@tanstack/react-query';
import type { VacancyRepository } from './vacancy-repository';

export const vacancyKeys = {
  all: ['vacancies'] as const,
  list: () => [...vacancyKeys.all, 'list'] as const,
};

export const vacanciesQuery = (repository: VacancyRepository) =>
  queryOptions({ queryKey: vacancyKeys.list(), queryFn: () => repository.list() });
