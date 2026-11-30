/**
 * localStorage that never throws. Storage can be blocked (private window,
 * sandboxed frame, thumbnail capture); then preferences are simply not kept.
 */
export const safeStorage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage unavailable: the value lives only for this session.
    }
  },
};
