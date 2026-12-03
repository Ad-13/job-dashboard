import { queryOptions } from '@tanstack/react-query';
import type { DialogRepository } from './dialog-repository';

export const dialogKeys = {
  all: ['dialogs'] as const,
  list: () => [...dialogKeys.all, 'list'] as const,
};

export const dialogsQuery = (repository: DialogRepository) =>
  queryOptions({ queryKey: dialogKeys.list(), queryFn: () => repository.list() });
