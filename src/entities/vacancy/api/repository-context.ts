import { createContext, use } from 'react';
import type { VacancyRepository } from './vacancy-repository';

export const VacancyRepositoryContext = createContext<VacancyRepository | null>(null);

export function useVacancyRepository(): VacancyRepository {
  const repository = use(VacancyRepositoryContext);
  if (!repository)
    throw new Error('VacancyRepositoryContext is missing. Wrap the app in AppProviders.');
  return repository;
}
