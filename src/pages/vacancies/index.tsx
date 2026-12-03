import { useSuspenseQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useSearchParams } from 'react-router';
import {
  applicationsQuery,
  findApplicationFor,
  isClosed,
  useApplicationRepository,
} from '@/entities/application';
import {
  isFoundToday,
  packageCommand,
  useVacancyRepository,
  VACANCY_STATUSES,
  VacancyList,
  VacancyRow,
  type VacancyStatus,
  type VacancyTier,
  vacanciesQuery,
} from '@/entities/vacancy';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { DeleteVacancyButton } from '@/features/vacancy-delete/DeleteVacancyButton';
import { DocsMenu } from '@/features/vacancy-documents';
import { StarToggle } from '@/features/vacancy-star/StarToggle';

import { useChangeVacancyStatus } from '@/features/vacancy-status/useChangeVacancyStatus';
import { Badge, Button, PageHeader, Panel, Segmented } from '@/shared/ui';
import { usePreviewLink } from '@/widgets/vacancy-quick-view/VacancyQuickView';
import { VacancyStage } from '@/widgets/vacancy-stage/VacancyStage';
import { SORT_LABELS, sortVacancies, VACANCY_SORTS, type VacancySort } from './model/sort';
import styles from './VacanciesPage.module.css';

type TierFilter = 'all' | VacancyTier;
/** `closed` = applied, and the application ended (Rejected, No answer, Withdrawn). */
type StatusFilter = 'all' | 'closed' | VacancyStatus;
/** `today` = only rows the latest /job-digest saved today, so a new batch is not lost among older ones. */
type FoundFilter = 'any' | 'today';

/** Filters and sort live in the URL (?tier=A&status=new&found=today&sort=starred): they survive navigation. */
function useFilters() {
  const [params, setParams] = useSearchParams();
  const tier = (
    ['A', 'B', 'C'].includes(params.get('tier') ?? '') ? params.get('tier') : 'all'
  ) as TierFilter;
  const rawStatus = params.get('status') ?? 'new';
  const status = ([...VACANCY_STATUSES, 'closed', 'all'] as string[]).includes(rawStatus)
    ? (rawStatus as StatusFilter)
    : 'new';
  const sort = (VACANCY_SORTS as readonly string[]).includes(params.get('sort') ?? '')
    ? (params.get('sort') as VacancySort)
    : 'recommended';
  const found: FoundFilter = params.get('found') === 'today' ? 'today' : 'any';
  const set = (key: 'tier' | 'status' | 'sort' | 'found', value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set(key, value);
      return next;
    });
  return {
    tier,
    status,
    setTier: (v: TierFilter) => set('tier', v),
    setStatus: (v: StatusFilter) => set('status', v),
    sort,
    setSort: (v: VacancySort) => set('sort', v),
    found,
    setFound: (v: FoundFilter) => set('found', v),
  };
}

export function VacanciesPage() {
  const { data } = useSuspenseQuery(vacanciesQuery(useVacancyRepository()));
  const { tier, status, setTier, setStatus, sort, setSort, found, setFound } = useFilters();
  const changeStatus = useChangeVacancyStatus();
  const openPreview = usePreviewLink();

  const { data: applications } = useSuspenseQuery(applicationsQuery(useApplicationRepository()));
  // A sent vacancy whose process ended leaves "Applied" and moves to "Closed": no need to delete it,
  // and it still counts for the weekly goal and analytics.
  const ended = (v: (typeof data.items)[number]) =>
    v.status === 'applied' && isClosed(findApplicationFor(applications.items, v)?.status ?? '');
  const byStatus = (s: StatusFilter) =>
    data.items.filter((v) => {
      if (s === 'all') return true;
      if (s === 'closed') return ended(v);
      if (s === 'applied') return v.status === 'applied' && !ended(v);
      return v.status === s;
    });
  const [params, setParams] = useSearchParams();
  const query = (params.get('q') ?? '').trim().toLowerCase();
  const matches = (v: (typeof data.items)[number]) =>
    query === '' || `${v.title} ${v.company}`.toLowerCase().includes(query);
  const inFound = (v: (typeof data.items)[number]) => found === 'any' || isFoundToday(v);
  const visible = sortVacancies(
    byStatus(status)
      .filter(inFound)
      .filter((v) => tier === 'all' || v.tier === tier)
      .filter(matches),
    sort,
  );
  const inStatus = byStatus(status).filter(inFound);
  const foundTodayInStatus = byStatus(status).filter((v) => isFoundToday(v)).length;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Vacancies"
        lede={
          <>
            Found by <code className={styles.cmd}>/job-digest</code>. Copy a command to build the
            application in the chat.
          </>
        }
      />

      <div className={styles.filters}>
        <label className={styles.search}>
          <Search size={15} aria-hidden />
          <input
            type="search"
            placeholder="Search title or company"
            aria-label="Search vacancies by title or company"
            value={params.get('q') ?? ''}
            onChange={(event) => {
              const value = event.target.value;
              setParams(
                (prev) => {
                  const next = new URLSearchParams(prev);
                  if (value) next.set('q', value);
                  else next.delete('q');
                  return next;
                },
                { replace: true },
              );
            }}
          />
        </label>
        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: 'new', label: 'New', count: byStatus('new').length },
            { value: 'applying', label: 'Applying', count: byStatus('applying').length },
            { value: 'paused', label: 'Paused', count: byStatus('paused').length },
            { value: 'applied', label: 'Applied', count: byStatus('applied').length },
            { value: 'closed', label: 'Closed', count: byStatus('closed').length },
            { value: 'skipped', label: 'Skipped', count: byStatus('skipped').length },
            { value: 'all', label: 'All', count: data.items.length },
          ]}
        />
        <Segmented
          label="Found"
          value={found}
          onChange={setFound}
          options={[
            { value: 'any', label: 'Any day' },
            { value: 'today', label: 'New today', count: foundTodayInStatus },
          ]}
        />
        <Segmented
          label="Tier"
          value={tier}
          onChange={setTier}
          options={[
            { value: 'all', label: 'All tiers' },
            { value: 'A', label: 'A', count: inStatus.filter((v) => v.tier === 'A').length },
            { value: 'B', label: 'B', count: inStatus.filter((v) => v.tier === 'B').length },
            { value: 'C', label: 'C', count: inStatus.filter((v) => v.tier === 'C').length },
          ]}
        />
        <Segmented
          label="Sort"
          value={sort}
          onChange={setSort}
          options={VACANCY_SORTS.map((value) => ({ value, label: SORT_LABELS[value] }))}
        />
      </div>

      {data.invalid.length > 0 && (
        <p className={styles.warning} role="status">
          <Badge tone="warning">{data.invalid.length} rows skipped</Badge> Sheet rows{' '}
          {data.invalid.map((r) => r.rowNumber).join(', ')} could not be read. Check dates, tier and
          status there.
        </p>
      )}

      <Panel flush title={`${visible.length} ${visible.length === 1 ? 'vacancy' : 'vacancies'}`}>
        {visible.length === 0 ? (
          <p className={styles.empty}>
            Nothing here. Change the filters or run /job-digest in the chat.
          </p>
        ) : (
          <VacancyList>
            {visible.map((vacancy) => (
              <VacancyRow
                key={vacancy.id}
                vacancy={vacancy}
                status={<VacancyStage vacancy={vacancy} />}
                star={<StarToggle vacancy={vacancy} />}
                documents={<DocsMenu vacancy={vacancy} />}
                actions={
                  <>
                    <Button variant="ghost" onClick={() => openPreview(vacancy.id)}>
                      Details
                    </Button>
                    {vacancy.status === 'new' && (
                      <Button
                        variant="ghost"
                        disabled={changeStatus.isPending}
                        onClick={() => changeStatus.mutate({ vacancy, status: 'skipped' })}
                      >
                        Skip
                      </Button>
                    )}
                    <CopyCommandButton
                      command={packageCommand(vacancy)}
                      variant={
                        vacancy.tier === 'A' && vacancy.status === 'new' ? 'primary' : 'secondary'
                      }
                    />
                    <DeleteVacancyButton vacancy={vacancy} />
                  </>
                }
              />
            ))}
          </VacancyList>
        )}
      </Panel>
    </div>
  );
}
