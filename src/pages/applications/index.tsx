import { useSuspenseQuery } from '@tanstack/react-query';
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  type Application,
  applicationsQuery,
  useApplicationRepository,
} from '@/entities/application';
import { contactsFor, contactsQuery, useContactRepository } from '@/entities/contact';
import { ChannelMenu } from '@/features/application-channel/ChannelMenu';
import { ReasonMenu } from '@/features/application-reason/ReasonMenu';
import { ApplicationStatusMenu } from '@/features/application-status/ApplicationStatusMenu';
import { REPORT_SHEET_URL } from '@/shared/config/sheet';
import { isoDate, relativeDay } from '@/shared/lib/dates';
import { Badge, CompanyLine, PageHeader, Panel, TitleLine } from '@/shared/ui';
import styles from './ApplicationsPage.module.css';

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});
const helper = createColumnHelper<typeof features, Application>();

/** Who you talk to at the company, from the Contacts tab (the query is shared and cached). */
function PeopleCell({ application }: { application: Application }) {
  const { data } = useSuspenseQuery(contactsQuery(useContactRepository()));
  const people = contactsFor(data.items, application);
  if (people.length === 0)
    return <span className={styles.muted}>{application.contact || 'None yet'}</span>;
  const due = people.filter((p) => p.nextFollowUp !== '' && p.nextFollowUp <= isoDate()).length;
  return (
    <div className={styles.companyCell}>
      <span>{people.map((p) => p.name).join(', ')}</span>
      <span className={styles.muted}>
        {due > 0 ? `${due} follow-up due` : people.map((p) => p.status).join(', ')}
      </span>
    </div>
  );
}

// Columns are defined once at module level: a new array every render would make the table recompute.
const columns = helper.columns([
  // Same reading order as the vacancy rows: role and its status, then the company below.
  helper.accessor('role', {
    header: 'Role',
    sortFn: 'text',
    cell: ({ row }) => (
      <div className={styles.companyCell}>
        <TitleLine
          status={
            <>
              <ApplicationStatusMenu application={row.original} />
              <ReasonMenu application={row.original} />
            </>
          }
        >
          <span className={styles.company}>{row.original.role}</span>
        </TitleLine>
        <CompanyLine company={row.original.company} />
      </div>
    ),
  }),
  helper.accessor('channel', {
    header: 'Sent via',
    enableSorting: false,
    cell: ({ row }) => <ChannelMenu application={row.original} />,
  }),
  helper.accessor('contact', {
    header: 'People',
    enableSorting: false,
    cell: ({ row }) => <PeopleCell application={row.original} />,
  }),
  helper.accessor('location', { header: 'Location', enableSorting: false }),
  helper.accessor('dateApplied', { header: 'Applied', sortFn: 'alphanumeric' }),
  helper.accessor('nextStepDate', {
    header: 'Next step',
    sortFn: 'alphanumeric',
    sortUndefined: 'last',
    cell: ({ row }) =>
      row.original.nextStep ? (
        <div className={styles.companyCell}>
          <span>{row.original.nextStep}</span>
          {row.original.nextStepDate && (
            <span className={styles.muted}>{relativeDay(row.original.nextStepDate)}</span>
          )}
        </div>
      ) : (
        <span className={styles.muted}>None</span>
      ),
  }),
]);

export function ApplicationsPage() {
  const { data } = useSuspenseQuery(applicationsQuery(useApplicationRepository()));
  const navigate = useNavigate();
  const table = useTable({
    features,
    columns,
    data: data.items,
    initialState: { sorting: [{ id: 'dateApplied', desc: true }] },
  });

  return (
    <div className={styles.page}>
      <PageHeader
        title="Applications"
        lede="Every vacancy you marked as applied: how it was sent, who you talk to, and what happened next. Click a row for details and people."
        aside={
          <a
            className={styles.headLink}
            href={REPORT_SHEET_URL}
            target="_blank"
            rel="noreferrer noopener"
            title="Bewerbungsnachweis: the Applications tab grouped by month, German labels, without notes and salary. File, Download, PDF there."
          >
            Jobcenter report <ExternalLink size={13} aria-hidden />
          </a>
        }
      />
      {data.invalid.length > 0 && (
        <p className={styles.warning} role="status">
          <Badge tone="warning">{data.invalid.length} rows skipped</Badge> Sheet rows{' '}
          {data.invalid.map((r) => r.rowNumber).join(', ')} could not be read. Check the dates and
          the status there.
        </p>
      )}
      <Panel
        flush
        title={`${data.items.length} ${data.items.length === 1 ? 'application' : 'applications'}`}
      >
        {data.items.length === 0 ? (
          <p className={styles.empty}>
            No applications yet. Mark a vacancy as applied and it appears here.
          </p>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id}>
                    {group.headers.map((header) => {
                      const sorted = header.column.getIsSorted();
                      return (
                        <th
                          key={header.id}
                          aria-sort={
                            sorted === 'asc'
                              ? 'ascending'
                              : sorted === 'desc'
                                ? 'descending'
                                : undefined
                          }
                        >
                          {header.column.getCanSort() ? (
                            <button
                              type="button"
                              className={styles.sort}
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              <table.FlexRender header={header} />
                              {sorted === 'asc' && <ArrowUp size={13} aria-hidden />}
                              {sorted === 'desc' && <ArrowDown size={13} aria-hidden />}
                            </button>
                          ) : (
                            <table.FlexRender header={header} />
                          )}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className={styles.row}
                    onClick={(event) => {
                      // The status menu lives in the row: its trigger is a button, and its items
                      // render in a portal outside the row, but React still bubbles their clicks here.
                      const target = event.target as Element;
                      if (!event.currentTarget.contains(target) || target.closest('button, a'))
                        return;
                      navigate(`/applications/${row.original.id}`);
                    }}
                  >
                    {row.getAllCells().map((cell) => (
                      <td key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
