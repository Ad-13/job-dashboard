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
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  type Application,
  applicationStatusTone,
  applicationsQuery,
  useApplicationRepository,
} from '@/entities/application';
import { relativeDay } from '@/shared/lib/dates';
import { Badge, PageHeader, Panel } from '@/shared/ui';
import styles from './ApplicationsPage.module.css';

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});
const helper = createColumnHelper<typeof features, Application>();

// Columns are defined once at module level: a new array every render would make the table recompute.
const columns = helper.columns([
  helper.accessor('company', {
    header: 'Company',
    sortFn: 'text',
    cell: ({ row }) => (
      <div className={styles.companyCell}>
        <span className={styles.company}>{row.original.company}</span>
        <span className={styles.muted}>{row.original.role}</span>
      </div>
    ),
  }),
  helper.accessor('location', { header: 'Location', enableSorting: false }),
  helper.accessor('dateApplied', { header: 'Applied', sortFn: 'alphanumeric' }),
  helper.accessor('status', {
    header: 'Status',
    sortFn: 'text',
    cell: ({ getValue }) => <Badge tone={applicationStatusTone(getValue())}>{getValue()}</Badge>,
  }),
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
        lede="From the Applications tab of the tracker. Click a row for details."
      />
      <Panel
        flush
        title={`${data.items.length} ${data.items.length === 1 ? 'application' : 'applications'}`}
      >
        {data.items.length === 0 ? (
          <p className={styles.empty}>
            No applications yet. They appear here after a package is sent.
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
                    onClick={() => navigate(`/applications/${row.original.id}`)}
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
