import { queryOptions } from '@tanstack/react-query';
import type { ApplicationRepository } from './application-repository';

export const applicationKeys = {
  all: ['applications'] as const,
  list: () => [...applicationKeys.all, 'list'] as const,
};

export const applicationsQuery = (repository: ApplicationRepository) =>
  queryOptions({ queryKey: applicationKeys.list(), queryFn: () => repository.list() });
