import { createContext, use } from 'react';
import type { DialogRepository } from './dialog-repository';

export const DialogRepositoryContext = createContext<DialogRepository | null>(null);

export function useDialogRepository(): DialogRepository {
  const repository = use(DialogRepositoryContext);
  if (!repository)
    throw new Error('DialogRepositoryContext is missing. Wrap the app in AppProviders.');
  return repository;
}
