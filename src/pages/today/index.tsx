import { useSuspenseQuery } from '@tanstack/react-query';
import { applicationsQuery, useApplicationRepository } from '@/entities/application';
import {
  packageCommand,
  useVacancyRepository,
  VacancyRow,
  vacanciesQuery,
} from '@/entities/vacancy';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { formatLongDate, relativeDay } from '@/shared/lib/dates';
import { PageHeader, Panel, Stat } from '@/shared/ui';
import { buildTodaySummary } from './model/summary';
import styles from './TodayPage.module.css';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function TodayPage() {
  const { data: vacancies } = useSuspenseQuery(vacanciesQuery(useVacancyRepository()));
  const { data: applications } = useSuspenseQuery(applicationsQuery(useApplicationRepository()));
  const summary = buildTodaySummary(vacancies.items, applications.items);
  const maxFunnel = Math.max(1, ...summary.funnel.map((s) => s.count));

  return (
    <div className={styles.page}>
      <PageHeader
        title={`Today, ${formatLongDate(new Date())}`}
        lede={`${count(summary.strongCount, 'strong match', 'strong matches')} to apply to · ${count(summary.followUps.length, 'follow-up', 'follow-ups')} planned`}
        aside={
          <section className={styles.week} aria-label="Last 7 days">
            <Stat value={summary.week.found} label="found" />
            <Stat value={summary.week.applied} label="applied" />
            <Stat value={summary.followUps.filter((f) => f.days <= 3).length} label="due soon" />
          </section>
        }
      />

      <section aria-labelledby="apply-today" className={styles.main}>
        <h2 id="apply-today" className={styles.sectionTitle}>
          Apply today
        </h2>
        {summary.toApply.length === 0 ? (
          <p className={styles.empty}>
            No new matches. Run /job-digest in the chat to look for fresh vacancies.
          </p>
        ) : (
          <div className={styles.list}>
            {summary.toApply.map((vacancy) => (
              <VacancyRow
                key={vacancy.id}
                vacancy={vacancy}
                actions={
                  <CopyCommandButton
                    command={packageCommand(vacancy)}
                    variant={vacancy.tier === 'A' ? 'primary' : 'secondary'}
                  />
                }
              />
            ))}
          </div>
        )}
      </section>

      <aside className={styles.side}>
        <Panel title="Follow-ups">
          {summary.followUps.length === 0 ? (
            <p className={styles.empty}>Nothing planned.</p>
          ) : (
            <ul className={styles.followUps}>
              {summary.followUps.map(({ application, days }) => (
                <li key={application.id} className={styles.followUp}>
                  <b>{application.company}</b>
                  <span className={styles.when} data-overdue={days < 0 || undefined}>
                    {relativeDay(application.nextStepDate)}
                  </span>
                  <span className={styles.what}>{application.nextStep}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Funnel">
          <ul className={styles.funnel}>
            {summary.funnel.map(({ stage, count }) => (
              <li key={stage} className={styles.bar}>
                <span>{stage}</span>
                <span className={styles.track}>
                  <span
                    className={styles.fill}
                    style={{ width: `${(count / maxFunnel) * 100}%` }}
                  />
                </span>
                <span className={styles.count}>{count}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </aside>
    </div>
  );
}
