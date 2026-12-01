import { Badge, type BadgeTone, PageHeader, Panel } from '@/shared/ui';
import { ACCESS_LABEL, type Access, SOURCES } from './model/sources';
import styles from './SourcesPage.module.css';

const TONE: Record<Access, BadgeTone> = {
  connector: 'success',
  'public-api': 'accent',
  'single-page': 'neutral',
  'email-alert': 'warning',
  'not-used': 'danger',
};

export function SourcesPage() {
  return (
    <div className={styles.page}>
      <PageHeader
        title="Sources"
        lede="Where vacancies come from and how Claude reaches each source safely."
      />
      <Panel title="Sources and access" flush>
        <ul className={styles.list}>
          {SOURCES.map((source) => (
            <li key={source.name}>
              <div className={styles.head}>
                <strong>{source.name}</strong>
                <Badge tone={TONE[source.access]}>{ACCESS_LABEL[source.access]}</Badge>
              </div>
              <p>{source.how}</p>
              <p className={styles.safe}>{source.safe}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
