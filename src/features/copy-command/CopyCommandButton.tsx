import { Button, type ButtonProps, useToast } from '@/shared/ui';

interface CopyCommandButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  command: string;
  label?: string;
}

/**
 * The bridge from the dashboard to the chat: copies a ready command
 * (for example "/job-application-package <link>") to paste into Claude.
 * If the clipboard is blocked, the toast shows the command so it can be copied by hand.
 */
export function CopyCommandButton({
  command,
  label = 'Copy command',
  ...buttonProps
}: CopyCommandButtonProps) {
  const toast = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      toast.add({ title: 'Command copied', description: 'Paste it into the chat.' });
    } catch {
      toast.add({ title: 'Copy it by hand', description: command });
    }
  }

  return (
    <Button {...buttonProps} onClick={copy}>
      {label}
    </Button>
  );
}
