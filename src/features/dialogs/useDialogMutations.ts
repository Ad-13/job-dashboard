import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  type Dialog,
  type DialogMessage,
  type DialogMeta,
  dialogKeys,
  type NewDialog,
  useDialogRepository,
} from '@/entities/dialog';
import type { ParsedRows } from '@/shared/api/parse-rows';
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

export function useCreateDialog() {
  const repository = useDialogRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dialog: NewDialog) => repository.create(dialog),
    onError: useOnError('Conversation not created'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: dialogKeys.all }),
  });
}

/**
 * Saves the whole message list of one conversation. The cache is patched first, so a new
 * line appears at once (like a messenger); on error the previous list comes back.
 */
export function useSaveMessages() {
  const repository = useDialogRepository();
  const queryClient = useQueryClient();
  const onError = useOnError('Message not saved');
  return useMutation({
    mutationFn: ({ dialog, messages }: { dialog: Dialog; messages: DialogMessage[] }) =>
      repository.saveMessages(dialog, messages),
    onMutate: async ({ dialog, messages }) => {
      await queryClient.cancelQueries({ queryKey: dialogKeys.list() });
      const previous = queryClient.getQueryData<ParsedRows<Dialog>>(dialogKeys.list());
      queryClient.setQueryData<ParsedRows<Dialog>>(
        dialogKeys.list(),
        (data) =>
          data && {
            ...data,
            items: data.items.map((d) =>
              d.rowNumber === dialog.rowNumber ? { ...d, messages } : d,
            ),
          },
      );
      return { previous };
    },
    onError: (error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(dialogKeys.list(), context.previous);
      onError(error);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: dialogKeys.all }),
  });
}

export function useUpdateDialogMeta() {
  const repository = useDialogRepository();
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ dialog, meta }: { dialog: Dialog; meta: DialogMeta }) =>
      repository.updateMeta(dialog, meta),
    onError: useOnError('Not saved'),
    onSuccess: () => toast.add({ title: 'Saved' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: dialogKeys.all }),
  });
}
