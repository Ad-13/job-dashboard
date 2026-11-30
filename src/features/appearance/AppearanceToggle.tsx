import { Moon, Sun } from 'lucide-react';
import { appearanceStore, useAppearance } from '@/shared/lib/appearance';
import { Button } from '@/shared/ui';

/** Quick light/dark switch for the rail. The full choice (system, skin) lives in Settings. */
export function AppearanceToggle() {
  const { scheme } = useAppearance();
  const isDark =
    scheme === 'dark' || (scheme === 'system' && document.documentElement.dataset.theme === 'dark');

  return (
    <Button
      variant="ghost"
      onClick={() => appearanceStore.set({ scheme: isDark ? 'light' : 'dark' })}
    >
      {isDark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
      {isDark ? 'Light theme' : 'Dark theme'}
    </Button>
  );
}
