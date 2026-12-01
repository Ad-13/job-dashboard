import { Menu } from '@base-ui/react/menu';
import { Check, ChevronDown } from 'lucide-react';
import { cx } from '@/shared/lib/cx';
import type { BadgeTone } from '../badge/Badge';
import styles from './StatusPill.module.css';

export interface StatusOption<T extends string = string> {
  value: T;
  label: string;
  tone: BadgeTone;
}

/**
 * The one status element of the app, for vacancies and applications alike.
 * A pill with a coloured dot and an outline, so it never reads as one of the caveat badges.
 * With `onChange` the pill is also the control: hover shows a chevron, click opens a menu
 * with every status. A value missing from `options` (free text typed in the sheet) still renders, neutral.
 */
export function StatusPill<T extends string>({
  value,
  options,
  onChange,
  disabled = false,
}: {
  value: string;
  options: readonly StatusOption<T>[];
  onChange?: (value: T) => void;
  disabled?: boolean;
}) {
  const current = options.find((option) => option.value === value) ?? {
    value,
    label: value,
    tone: 'neutral' as const,
  };
  const face = (
    <>
      <span className={styles.dot} aria-hidden />
      {current.label}
    </>
  );

  if (!onChange) {
    return <span className={cx(styles.pill, styles[current.tone])}>{face}</span>;
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        className={cx(styles.pill, styles.trigger, styles[current.tone])}
        disabled={disabled}
        aria-label={`Status: ${current.label}. Change status`}
      >
        {face}
        <ChevronDown size={13} aria-hidden className={styles.chevron} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={6} align="start" className={styles.positioner}>
          <Menu.Popup className={styles.popup}>
            <Menu.RadioGroup
              value={value}
              onValueChange={(next) => {
                if (next !== value) onChange(next as T);
              }}
            >
              {options.map((option) => (
                <Menu.RadioItem key={option.value} value={option.value} className={styles.item}>
                  <span className={cx(styles.dot, styles[option.tone])} aria-hidden />
                  {option.label}
                  <Menu.RadioItemIndicator className={styles.check}>
                    <Check size={14} aria-hidden />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
