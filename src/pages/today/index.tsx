import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { applicationsQuery, useApplicationRepository } from '@/entities/application';
import { contactsFor, contactsQuery, useContactRepository } from '@/entities/contact';
import {
  isFoundToday,
  packageCommand,
  useVacancyRepository,
  VacancyList,
  VacancyRow,
  vacanciesQuery,
} from '@/entities/vacancy';
import { findContactsCommand } from '@/features/contacts/ContactsPanel';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { DocsMenu } from '@/features/vacancy-documents';
import { StarToggle } from '@/features/vacancy-star/StarToggle';

import { SKIN_FEATURES, useAppearance } from '@/shared/lib/appearance';
import { formatLongDate, relativeDay } from '@/shared/lib/dates';
import { useDailyGoal, useWeeklyGoal } from '@/shared/lib/weekly-goal';
import { Badge, Button, PageHeader, Panel, Stat, StatStrip } from '@/shared/ui';
import { DailyGoal } from '@/widgets/daily-goal/DailyGoal';
import { GoalGauge } from '@/widgets/goal-gauge/GoalGauge';
import { JobGlobe } from '@/widgets/job-globe/JobGlobe';
import { usePreviewLink } from '@/widgets/vacancy-quick-view/VacancyQuickView';
import { VacancyStage } from '@/widgets/vacancy-stage/VacancyStage';
import { buildTodaySummary } from './model/summary';
import styles from './TodayPage.module.css';
import { Spotlight } from './ui/Spotlight';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function greeting(hour: number) {
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function TodayPage() {
  const { data: vacancies } = useSuspenseQuery(vacanciesQuery(useVacancyRepository()));
  const { data: applications } = useSuspenseQuery(applicationsQuery(useApplicationRepository()));
  const { data: contacts } = useSuspenseQuery(contactsQuery(useContactRepository()));
  const dailyGoal = useDailyGoal();
  const summary = buildTodaySummary(
    vacancies.items,
    applications.items,
    new Date(),
    contacts.items,
    dailyGoal,
  );
  // Today's /job-digest batch (new rows only), linked to the Vacancies filter.
  const foundToday = vacancies.items.filter((v) => v.status === 'new' && isFoundToday(v)).length;
  const applicationOf = (contact: (typeof contacts.items)[number]) =>
    applications.items.find((a) => contactsFor([contact], a).length > 0);
  const maxFunnel = Math.max(1, ...summary.funnel.map((s) => s.count));
  const dueSoon = summary.followUps.filter((f) => f.days <= 3).length;
  const openPreview = usePreviewLink();
  const { skin } = useAppearance();
  const { hero, stats } = SKIN_FEATURES[skin];
  const goal = useWeeklyGoal();
  const todayIndex = (new Date().getDay() + 6) % 7;
  const lede = `${formatLongDate(new Date())} · ${count(summary.strongCount, 'strong match', 'strong matches')} to apply to · ${count(summary.followUps.length, 'follow-up', 'follow-ups')} planned`;

  return (
    <div className={styles.page}>
      {hero === 'globe' && (
        <section className={styles.hero}>
          <div className={styles.heroText}>
            <p className={styles.greeting}>{greeting(new Date().getHours())}, Andrew</p>
            <h1>Today</h1>
            <p className={styles.heroLede}>{lede}</p>
          </div>
          <JobGlobe
            key={document.documentElement.dataset.theme}
            vacancies={vacancies.items.filter((v) => v.status !== 'skipped')}
          />
        </section>
      )}

      {hero === 'greeting' && (
        <section className={styles.greetingHero}>
          <div className={styles.heroText}>
            <p className={styles.heroDate}>{formatLongDate(new Date())}</p>
            <h1>{greeting(new Date().getHours())}, Andrew</h1>
            <p className={styles.heroLede}>Here is where your job search stands today.</p>
            <ul className={styles.chips}>
              <li>
                <strong>{summary.toApply.length}</strong> to apply
              </li>
              <li>
                <strong>{summary.week.found}</strong> found this week
              </li>
              <li>
                <strong>{dueSoon}</strong> follow-ups due
              </li>
            </ul>
          </div>
          <GoalGauge
            value={summary.week.applied}
            goal={goal}
            label="applied this week"
            days={summary.weekDays}
            todayIndex={todayIndex}
          />
        </section>
      )}

      {hero === undefined && <PageHeader title="Today" lede={lede} />}

      <DailyGoal
        today={summary.appliedToday}
        goal={dailyGoal}
        weekDays={summary.weekDays}
        weekTotal={summary.week.applied}
        streak={summary.streak}
        todayIndex={todayIndex}
      />

      {stats === 'spotlight' && <Spotlight summary={summary} dueSoon={dueSoon} goal={goal} />}

      {hero !== 'greeting' && stats !== 'spotlight' && (
        <StatStrip>
          <Stat label="To apply" value={summary.toApply.length} hint="tier A and B, new" />
          <Stat label="Found this week" value={summary.week.found} />
          <Stat
            label="Applied this week"
            value={summary.week.applied}
            hint={<Link to="/settings">goal {goal}</Link>}
          />
          <Stat label="Follow-ups due" value={dueSoon} hint="within 3 days" />
        </StatStrip>
      )}

      <div className={styles.columns}>
        <Panel
          flush
          title="Apply today"
          actions={
            <span className={styles.panelLinks}>
              {foundToday > 0 && (
                <Link to="/vacancies?status=new&found=today" className={styles.panelLink}>
                  {foundToday} new today
                </Link>
              )}
              <Link to="/vacancies" className={styles.panelLink}>
                All vacancies
              </Link>
            </span>
          }
        >
          {summary.toApply.length === 0 ? (
            <p className={styles.empty}>
              No new matches. Run /job-digest in the chat to look for fresh vacancies.
            </p>
          ) : (
            <VacancyList>
              {summary.toApply.map((vacancy) => (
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
                      <CopyCommandButton
                        command={packageCommand(vacancy)}
                        variant={vacancy.tier === 'A' ? 'primary' : 'secondary'}
                      />
                    </>
                  }
                />
              ))}
            </VacancyList>
          )}
        </Panel>

        <aside className={styles.side}>
          <Panel title="People to reach">
            {summary.contactsDue.length === 0 && summary.needContact.length === 0 ? (
              <p className={styles.muted}>
                No messages due. Starred and tier A applications without a contact show up here.
              </p>
            ) : (
              <ul className={styles.followUps}>
                {summary.contactsDue.map(({ contact, days }) => {
                  const application = applicationOf(contact);
                  return (
                    <li key={contact.id} className={styles.followUp}>
                      <span className={styles.company}>
                        {application ? (
                          <Link to={`/applications/${application.id}`}>{contact.name}</Link>
                        ) : (
                          contact.name
                        )}
                      </span>
                      <Badge tone={days < 0 ? 'danger' : 'warning'}>
                        {relativeDay(contact.nextFollowUp)}
                      </Badge>
                      <span className={styles.muted}>
                        Follow up · {contact.company}
                        {contact.position ? `, ${contact.position}` : ''}
                      </span>
                    </li>
                  );
                })}
                {summary.needContact.map(({ application, reason }) => (
                  <li key={application.id} className={styles.followUp}>
                    <span className={styles.company}>
                      <Link to={`/applications/${application.id}`}>{application.company}</Link>
                    </span>
                    <CopyCommandButton
                      command={findContactsCommand(application)}
                      label="Find"
                      variant="ghost"
                    />
                    <span className={styles.muted}>
                      No contact yet ({reason}) · {application.role}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Follow-ups">
            {summary.followUps.length === 0 ? (
              <p className={styles.muted}>Nothing planned.</p>
            ) : (
              <ul className={styles.followUps}>
                {summary.followUps.map(({ application, days }) => (
                  <li key={application.id} className={styles.followUp}>
                    <span className={styles.company}>{application.company}</span>
                    <Badge tone={days < 0 ? 'danger' : days <= 3 ? 'warning' : 'neutral'}>
                      {relativeDay(application.nextStepDate)}
                    </Badge>
                    <span className={styles.muted}>{application.nextStep}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Funnel">
            <ul className={styles.funnel}>
              {summary.funnel.map(({ stage, count: value }) => (
                <li key={stage} className={styles.bar}>
                  <span>{stage}</span>
                  <span className={styles.track}>
                    <span
                      className={styles.fill}
                      style={{ width: `${(value / maxFunnel) * 100}%` }}
                    />
                  </span>
                  <span className={styles.count}>{value}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
