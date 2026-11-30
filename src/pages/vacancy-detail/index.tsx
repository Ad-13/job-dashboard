import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Link, useParams } from 'react-router';
import {
  packageCommand,
  STATUS,
  TIER,
  useVacancyRepository,
  VACANCY_STATUSES,
  vacanciesQuery,
} from '@/entities/vacancy';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { useChangeVacancyStatus } from '@/features/vacancy-status/useChangeVacancyStatus';
import { relativeDay } from '@/shared/lib/dates';
import { Badge, PageHeader, Panel, Segmented } from '@/shared/ui';
import styles from './VacancyDetailPage.module.css';

export function VacancyDetailPage() {
  const { vacancyId } = useParams();
  const { data } = useSuspenseQuery(vacanciesQuery(useVacancyRepository()));
  const changeStatus = useChangeVacancyStatus();
  const vacancy = data.items.find((v) => v.id === vacancyId);

  if (!vacancy) {
    return (
      <div className={styles.page}>
        <PageHeader title="Vacancy not found" lede="It may have been removed from the sheet." />
        <Link to="/vacancies">Back to vacancies</Link>
      </div>
    );
  }

  const facts: Array<[string, string]> = [
    ['Company', vacancy.company],
    ['Mode / location', vacancy.location],
    ['Language', vacancy.language],
    ['Source', vacancy.source],
    ['Posted', vacancy.posted ? `${vacancy.posted} (${relativeDay(vacancy.posted)})` : 'Unknown'],
    ['Found', vacancy.found],
    ['Salary', vacancy.salary || 'Not stated'],
  ];
  // Only http(s) links are rendered: the value comes from the sheet, which anyone with edit access can change.
  const safeLink = vacancy.link.startsWith('https://') ? vacancy.link : null;

  return (
    <div className={styles.page}>
      <Link to="/vacancies" className={styles.back}>
        <ArrowLeft size={16} aria-hidden /> Vacancies
      </Link>
      <PageHeader
        title={vacancy.title}
        lede={
          <span className={styles.badges}>
            <Badge tone={TIER[vacancy.tier].tone}>
              Tier {vacancy.tier} · {TIER[vacancy.tier].label}
            </Badge>
            <Badge tone={STATUS[vacancy.status].tone}>{STATUS[vacancy.status].label}</Badge>
            <span>{vacancy.company}</span>
          </span>
        }
      />

      <div className={styles.columns}>
        <div className={styles.main}>
          <Panel title="Why it fits">
            <p>{vacancy.why || 'No note from the digest.'}</p>
            {vacancy.flags.length > 0 && (
              <ul className={styles.flags} aria-label="Caveats">
                {vacancy.flags.map((flag) => (
                  <li key={flag}>
                    <Badge tone="warning">{flag}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Details">
            <dl className={styles.facts}>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>

        <aside className={styles.side}>
          <Panel title="Next step">
            <div className={styles.actions}>
              <CopyCommandButton
                command={packageCommand(vacancy)}
                label="Copy package command"
                variant="primary"
              />
              {safeLink && (
                <a
                  className={styles.external}
                  href={safeLink}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Open posting <ExternalLink size={14} aria-hidden />
                </a>
              )}
            </div>
          </Panel>
          <Panel title="Status">
            <Segmented
              label="Status"
              value={vacancy.status}
              onChange={(status) => changeStatus.mutate({ vacancy, status })}
              options={VACANCY_STATUSES.map((value) => ({ value, label: STATUS[value].label }))}
            />
            <p className={styles.hint}>Saved to the Vacancies tab of the tracker.</p>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
