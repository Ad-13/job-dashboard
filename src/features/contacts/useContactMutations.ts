import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  type Contact,
  type ContactTouch,
  contactKeys,
  type NewContact,
  useContactRepository,
} from '@/entities/contact';
import { StaleRowError } from '@/shared/api/stale-row-error';
import { useToast } from '@/shared/ui';

function useOnError(title: string) {
  const toast = useToast();
  return (error: Error) =>
    toast.add({
      title: error instanceof StaleRowError ? 'Sheet changed' : title,
      description: error.message,
    });
}

export function useAddContact() {
  const repository = useContactRepository();
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: (contact: NewContact) => repository.create(contact),
    onError: useOnError('Contact not saved'),
    onSuccess: (_data, contact) => toast.add({ title: `${contact.name} added` }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: contactKeys.all }),
  });
}

export function useLogTouch() {
  const repository = useContactRepository();
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ contact, touch }: { contact: Contact; touch: ContactTouch }) =>
      repository.logTouch(contact, touch),
    onError: useOnError('Note not saved'),
    onSuccess: () => toast.add({ title: 'Note saved' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: contactKeys.all }),
  });
}

export function useChangeContactStatus() {
  const repository = useContactRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contact, status }: { contact: Contact; status: string }) =>
      repository.updateStatus(contact, status),
    onError: useOnError('Status not saved'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: contactKeys.all }),
  });
}
