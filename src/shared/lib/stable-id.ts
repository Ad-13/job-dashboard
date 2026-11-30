/**
 * Short, URL-safe id derived from a string (FNV-1a, 32 bit, base36).
 * Sheet rows have no ids and can be re-sorted, so a vacancy is identified by
 * its posting URL rather than by its row number.
 */
export function stableId(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}
