/** The Google Sheet that is the single source of truth for the dashboard and the chat skills. */
export const SPREADSHEET_ID = '1xVttLT35glXnlIue_8NLUKLfbFTcnLRQZ1E-08mwHB4';

/** Data starts in row 3: row 1 is a spacer, row 2 is the frozen header. Column A is a spacer. */
export const FIRST_DATA_ROW = 3;

export const SHEET_RANGES = {
  vacancies: 'Vacancies!B3:U',
  applications: 'Applications!B3:P',
} as const;

export const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`;
