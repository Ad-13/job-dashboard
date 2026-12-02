import { createContext, use } from 'react';
import type { ContactRepository } from './contact-repository';

export const ContactRepositoryContext = createContext<ContactRepository | null>(null);

export function useContactRepository(): ContactRepository {
  const repository = use(ContactRepositoryContext);
  if (!repository)
    throw new Error('ContactRepositoryContext is missing. Wrap the app in AppProviders.');
  return repository;
}
