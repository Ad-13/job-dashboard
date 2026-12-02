import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { applicationsQuery, useApplicationRepository } from '@/entities/application';
import { contactsFor, contactsQuery, useContactRepository } from '@/entities/contact';
import { ChannelMenu } from '@/features/application-channel/ChannelMenu';
import { ReasonMenu } from '@/features/application-reason/ReasonMenu';
import { ApplicationStatusMenu } from '@/features/application-status/ApplicationStatusMenu';
import { ContactsPanel } from '@/features/contacts/ContactsPanel';
import { relativeDay } from '@/shared/lib/dates';
import { CompanyLine, PageHeader, Panel } from '@/shared/ui';
import styles from '../vacancy-detail/VacancyDetailPage.module.css';

export function ApplicationDetailPage() {
  const { applicationId } = useParams();
  const { data } = useSuspenseQuery(applicationsQuery(useApplicationRepository()));
  const { data: contacts } = useSuspenseQuery(contactsQuery(useContactRepository()));
  const application = data.items.find((a) => a.id === applicationId);

  if (!application) {
    return (
      <div className={styles.page}>
        <PageHeader
          title="Application not found"
          lede="It may have been removed from the tracker."
        />
        <Link to="/applications">Back to applications</Link>
      </div>
    );
  }

  const facts: Array<[string, string]> = [
    ['Company', application.company],
    ['Location', application.location],
    ['Source', application.source],
    ['Applied', application.dateApplied || 'Not set'],
    ['Posting date', application.postingDate || 'Unknown'],
    ['Salary', application.salary || 'Not set'],
  ];
  if (application.contact) facts.push(['Contact (tracker)', application.contact]);
  const people = contactsFor(contacts.items, application);

  return (
    <div className={styles.page}>
      <Link to="/applications" className={styles.back}>
        <ArrowLeft size={16} aria-hidden /> Applications
      </Link>
      <PageHeader
        title={application.role}
        status={
          <>
            <ApplicationStatusMenu application={application} />
            <ReasonMenu application={application} />
          </>
        }
        lede={<CompanyLine size="lg" company={application.company} />}
      />
      <div className={styles.columns}>
        <div className={styles.main}>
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
          <Panel title={`People${people.length ? ` (${people.length})` : ''}`}>
            <ContactsPanel application={application} contacts={people} />
          </Panel>
          <Panel title="Notes">
            <p>{application.notes || 'No notes.'}</p>
          </Panel>
        </div>
        <aside className={styles.side}>
          <Panel title="Sent via">
            <ChannelMenu application={application} />
          </Panel>
          <Panel title="Next step">
            <p>{application.nextStep || 'None planned.'}</p>
            {application.nextStepDate && (
              <p className={styles.hint}>
                {application.nextStepDate} ({relativeDay(application.nextStepDate)})
              </p>
            )}
          </Panel>
        </aside>
      </div>
    </div>
  );
}
