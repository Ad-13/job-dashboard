import { appearanceStore, type ColorScheme, SKINS, useAppearance } from '@/shared/lib/appearance';
import { Button } from '@/shared/ui';
import styles from './AppearanceSettings.module.css';

const SCHEMES: Array<{ value: ColorScheme; label: string }> = [
  { value: 'system', label: 'Match system' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function AppearanceSettings() {
  const { scheme, skin } = useAppearance();

  return (
    <div className={styles.groups}>
      <fieldset className={styles.group}>
        <legend>Theme</legend>
        <div className={styles.options}>
          {SCHEMES.map((option) => (
            <Button
              key={option.value}
              variant={scheme === option.value ? 'primary' : 'secondary'}
              aria-pressed={scheme === option.value}
              onClick={() => appearanceStore.set({ scheme: option.value })}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend>Style</legend>
        <div className={styles.options}>
          {SKINS.map((value) => (
            <Button
              key={value}
              variant={skin === value ? 'primary' : 'secondary'}
              aria-pressed={skin === value}
              onClick={() => appearanceStore.set({ skin: value })}
            >
              {value[0]?.toUpperCase()}
              {value.slice(1)}
            </Button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
