import { useSyncExternalStore } from 'react';
import { safeStorage } from './safe-storage';

export type ColorScheme = 'system' | 'light' | 'dark';
export const SKINS = [
  'aurora',
  'orbit',
  'dusk',
  'indigo',
  'hud',
  'slate',
  'studio',
  'calm',
] as const;
export type Skin = (typeof SKINS)[number];

/**
 * What a skin changes beyond tokens: extra widgets or a different arrangement.
 * Pages read this instead of checking skin names, so a new skin only adds an entry here.
 */
export const SKIN_FEATURES: Record<Skin, { hero?: 'globe' | 'greeting'; stats?: 'spotlight' }> = {
  aurora: {},
  orbit: { hero: 'globe' },
  dusk: { hero: 'greeting' },
  indigo: { stats: 'spotlight' },
  hud: { hero: 'globe' },
  slate: {},
  studio: {},
  calm: {},
};

export interface Appearance {
  scheme: ColorScheme;
  skin: Skin;
}

const STORAGE_KEY = 'job-dashboard:appearance';
const DEFAULT: Appearance = { scheme: 'system', skin: 'aurora' };

function load(): Appearance {
  try {
    const saved = JSON.parse(safeStorage.get(STORAGE_KEY) ?? 'null') as Partial<Appearance> | null;
    const scheme = saved?.scheme;
    const skin = saved?.skin;
    return {
      scheme:
        scheme === 'light' || scheme === 'dark' || scheme === 'system' ? scheme : DEFAULT.scheme,
      skin: SKINS.includes(skin as Skin) ? (skin as Skin) : DEFAULT.skin,
    };
  } catch {
    return DEFAULT;
  }
}

const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)');

/** Writes the choice to <html>: data-theme picks the colour roles, data-skin the component tokens. */
function apply({ scheme, skin }: Appearance) {
  const root = document.documentElement;
  root.dataset.theme = scheme === 'system' ? (darkQuery().matches ? 'dark' : 'light') : scheme;
  root.dataset.skin = skin;
}

/*
 * A tiny external store: the rail toggle and the Settings page read the same value,
 * and React re-renders both through useSyncExternalStore. No state library needed.
 */
let current = load();
const listeners = new Set<() => void>();
const notify = () => {
  current = { ...current }; // new reference so useSyncExternalStore re-renders
  for (const listener of listeners) listener();
};

export const appearanceStore = {
  init() {
    apply(current);
    // Follow the OS while the user keeps "system".
    darkQuery().addEventListener('change', () => {
      if (current.scheme !== 'system') return;
      apply(current);
      notify(); // labels like "Light theme / Dark theme" depend on the resolved theme
    });
  },
  get: () => current,
  set(next: Partial<Appearance>) {
    current = { ...current, ...next };
    safeStorage.set(STORAGE_KEY, JSON.stringify(current));
    apply(current);
    notify();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function useAppearance(): Appearance {
  return useSyncExternalStore(appearanceStore.subscribe, appearanceStore.get);
}
