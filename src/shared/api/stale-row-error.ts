/**
 * Raised when a sheet row no longer holds the record we loaded (someone sorted or edited the sheet).
 * Rows have no ids, so every write checks the row first and refuses rather than writing to the wrong record.
 */
export class StaleRowError extends Error {
  constructor() {
    super('The sheet changed since it was loaded. The list was refreshed, try again.');
    this.name = 'StaleRowError';
  }
}
