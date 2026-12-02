import { useSuspenseQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { useSheetClient } from '@/shared/api/sheet-client-context';
import { SHEET_URL } from '@/shared/config/sheet';
import { PageHeader, Panel, Segmented } from '@/shared/ui';
import { sheetGridQuery } from './api/query';
import { SHEET_TABS, SHEET_VIEW, type SheetTab } from './model/grid';
import styles from './SheetPage.module.css';

export { sheetGridQuery } from './api/query';
export { SHEET_TABS } from './model/grid';

const TAB_OPTIONS = SHEET_TABS.map((tab) => ({ value: tab, label: SHEET_VIEW[tab].label }));

/** A cell as text; an https value becomes a short link, anything else is never markup. */
function Cell({ value }: { value: string }) {
  if (value.startsWith('https://')) {
    return (
      <a
        href={value}
        target="_blank"
        rel="noreferrer noopener"
        title={value}
        className={styles.link}
      >
        {new URL(value).hostname.replace(/^www\./, '')}
        <ExternalLink size={11} aria-hidden />
      </a>
    );
  }
  return (
    <span
      className={value.length <= 24 ? styles.short : styles.text}
      title={value.length > 60 ? value : undefined}
    >
      {value}
    </span>
  );
}

/**
 * The Google Sheet as it is, read-only: row numbers and column letters match the real sheet,
 * so "row 7, column N" means the same thing here, in the chat and in Google Sheets.
 * Editing stays in Google Sheets (link in the header) and in the status/notes controls.
 */
export function SheetPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab: SheetTab = (SHEET_TABS as readonly string[]).includes(requested ?? '')
    ? (requested as SheetTab)
    : 'vacancies';
  const { data } = useSuspenseQuery(sheetGridQuery(useSheetClient(), tab));

  return (
    <div className={styles.page}>
      <PageHeader
        title="Sheet"
        lede="Job Applications Tracker, read-only. Edit in Google Sheets or with the status and notes controls."
        aside={
          <a className={styles.open} href={SHEET_URL} target="_blank" rel="noreferrer noopener">
            Open in Google Sheets <ExternalLink size={13} aria-hidden />
          </a>
        }
      />
      <div className={styles.tabs}>
        <Segmented
          label="Tab"
          value={tab}
          options={TAB_OPTIONS}
          onChange={(next) => setParams(next === 'vacancies' ? {} : { tab: next })}
        />
      </div>
      <Panel flush title={`${SHEET_VIEW[tab].label}: ${data.rows.length} rows`}>
        {tab === 'vacancies' && (
          <p className={styles.note}>
            Column O (full posting text) is hidden here. Open a vacancy to read it.
          </p>
        )}
        <div className={styles.scroll}>
          <table className={styles.grid}>
            <thead>
              <tr>
                <th scope="col" className={styles.corner}>
                  <span className="visually-hidden">Row</span>
                </th>
                {data.columns.map(({ letter, header }) => (
                  <th key={letter} scope="col">
                    <span className={styles.letter}>{letter}</span>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map(({ rowNumber, cells }) => (
                <tr key={rowNumber}>
                  <th scope="row" className={styles.rowNumber}>
                    {rowNumber}
                  </th>
                  {cells.map((cell, i) => (
                    <td key={data.columns[i]?.letter ?? i}>
                      <Cell value={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
