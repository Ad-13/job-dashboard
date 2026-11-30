import type { Location } from 'react-router';
import { safeStorage } from '@/shared/lib/safe-storage';

const KEY = 'job-dashboard:last-location';

/**
 * Inside the Artifact the address bar belongs to claude.ai, so a refresh would
 * always start on "/". Remembering the last in-app location brings the user back
 * to where they were.
 */
export function readLastLocation(): string {
  const saved = safeStorage.get(KEY);
  return saved?.startsWith('/') ? saved : '/';
}

export function rememberLocation(location: Location): void {
  safeStorage.set(KEY, `${location.pathname}${location.search}`);
}
