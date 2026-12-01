import { Copy } from 'lucide-react';
import { Button, type ButtonProps, useToast } from '@/shared/ui';
import styles from './CopyCommandButton.module.css';

interface CopyCommandButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  command: string;
  /** Text instead of the command name; by default the button shows what it copies ("/job-digest"). */
  label?: string;
}

/**
 * The bridge from the dashboard to the chat: copies a ready command
 * (for example "/job-application-package <link>") to paste into Claude.
 * If the clipboard is blocked, the toast shows the command so it can be copied by hand.
 */
export function CopyCommandButton({ command, label, ...buttonProps }: CopyCommandButtonProps) {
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
    <Button {...buttonProps} onClick={copy} title={`Copy: ${command}`}>
      <Copy size={14} aria-hidden />
      {label ?? <code className={styles.command}>{command.split(' ')[0]}</code>}
    </Button>
  );
}
