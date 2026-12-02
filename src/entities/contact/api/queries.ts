import { queryOptions } from '@tanstack/react-query';
import type { ContactRepository } from './contact-repository';

export const contactKeys = {
  all: ['contacts'] as const,
  list: () => [...contactKeys.all, 'list'] as const,
};

export const contactsQuery = (repository: ContactRepository) =>
  queryOptions({ queryKey: contactKeys.list(), queryFn: () => repository.list() });
