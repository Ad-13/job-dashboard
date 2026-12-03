/** The Google Sheet that is the single source of truth for the dashboard and the chat skills. */
export const SPREADSHEET_ID = '1xVttLT35glXnlIue_8NLUKLfbFTcnLRQZ1E-08mwHB4';

/** Data starts in row 3: row 1 is a spacer, row 2 is the frozen header. Column A is a spacer. */
export const FIRST_DATA_ROW = 3;

export const SHEET_RANGES = {
  vacancies: 'Vacancies!B3:W',
  applications: 'Applications!B3:R',
  contacts: 'Contacts!B3:L',
} as const;

/** Numeric tab ids, needed by row deletion (the Sheets API deletes rows by sheetId, not by name). */
export const SHEET_TAB_IDS: Record<string, number> = {
  Applications: 0,
  Vacancies: 1,
  Contacts: 2,
};

export const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`;

/**
 * Interview preparation lives in its own spreadsheet ("Job Prep"), so the tracker stays a clean
 * record of the job search that Andrew can show to the Jobcenter.
 */
export const PREP_SPREADSHEET_ID = '1N-lwm8OHZTByJ7cjuPezCVaGOMmn3StnTdtq8a7Ph-Y';
export const PREP_RANGES = {
  dialogs: 'Dialogs!B3:I',
} as const;
export const PREP_SHEET_URL = `https://docs.google.com/spreadsheets/d/${PREP_SPREADSHEET_ID}/edit`;

/**
 * Report for the Jobcenter ("Bewerbungsnachweis"): a separate spreadsheet that pulls the
 * Applications tab with IMPORTRANGE, keeps only the columns the Jobcenter needs and groups
 * them by month. Nothing writes to it; it updates itself.
 */
export const REPORT_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1Xv7ukaXLTN1nmys-ZZewFDdN1JVYUPyXVSZAZ5hzVK4/edit';
