import { createContext, use } from 'react';
import type { ApplicationRepository } from './application-repository';

export const ApplicationRepositoryContext = createContext<ApplicationRepository | null>(null);

export function useApplicationRepository(): ApplicationRepository {
  const repository = use(ApplicationRepositoryContext);
  if (!repository)
    throw new Error('ApplicationRepositoryContext is missing. Wrap the app in AppProviders.');
  return repository;
}
