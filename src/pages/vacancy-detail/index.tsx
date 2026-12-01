import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Link, useParams } from 'react-router';
import {
  packageCommand,
  TIER,
  useVacancyRepository,
  VacancyDetails,
  vacanciesQuery,
} from '@/entities/vacancy';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { VacancyDocuments } from '@/features/vacancy-documents';
import { VacancyNotes } from '@/features/vacancy-notes/VacancyNotes';
import { StatusMenu } from '@/features/vacancy-status/StatusMenu';
import { Badge, CompanyLine, PageHeader, Panel } from '@/shared/ui';
import styles from './VacancyDetailPage.module.css';

export function VacancyDetailPage() {
  const { vacancyId } = useParams();
  const { data } = useSuspenseQuery(vacanciesQuery(useVacancyRepository()));
  const vacancy = data.items.find((v) => v.id === vacancyId);

  if (!vacancy) {
    return (
      <div className={styles.page}>
        <PageHeader title="Vacancy not found" lede="It may have been removed from the sheet." />
        <Link to="/vacancies">Back to vacancies</Link>
      </div>
    );
  }

  // Only https links are rendered: the value comes from the sheet, which anyone with edit access can change.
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
            <CompanyLine
              size="lg"
              company={vacancy.company}
              status={<StatusMenu vacancy={vacancy} />}
            />
            <Badge tone={TIER[vacancy.tier].tone}>
              Tier {vacancy.tier} · {TIER[vacancy.tier].label}
            </Badge>
          </span>
        }
      />

      <div className={styles.columns}>
        <Panel title="Vacancy">
          <VacancyDetails vacancy={vacancy} />
        </Panel>

        <aside className={styles.side}>
          <Panel title="Next step">
            <div className={styles.actions}>
              <CopyCommandButton command={packageCommand(vacancy)} variant="primary" />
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
          <Panel title="Application">
            <div className={styles.stack}>
              <VacancyDocuments vacancy={vacancy} />
              <VacancyNotes key={vacancy.id} vacancy={vacancy} />
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
