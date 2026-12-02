import { ExternalLink, Mail, Plus, UserRound } from 'lucide-react';
import { useId, useState } from 'react';
import type { Application } from '@/entities/application';
import {
  CONTACT_SOURCES,
  CONTACT_STATUS_OPTIONS,
  type Contact,
  FOLLOW_UP_AFTER_MESSAGE_DAYS,
  parseLog,
} from '@/entities/contact';
import { CopyCommandButton } from '@/features/copy-command/CopyCommandButton';
import { addDays, daysUntil, isoDate, relativeDay } from '@/shared/lib/dates';
import { Badge, Button, StatusPill } from '@/shared/ui';
import styles from './ContactsPanel.module.css';
import { useAddContact, useChangeContactStatus, useLogTouch } from './useContactMutations';

/** The chat command that looks for people at the company (find-contacts skill). */
export const findContactsCommand = (application: Pick<Application, 'company' | 'role'>) =>
  `/find-contacts ${application.company} | ${application.role}`;

function AddContactForm({ application, onDone }: { application: Application; onDone: () => void }) {
  const add = useAddContact();
  const id = useId();
  const [form, setForm] = useState({
    name: '',
    position: '',
    profileUrl: '',
    email: '',
    foundVia: 'LinkedIn',
  });
  const field = (key: keyof typeof form, label: string, type = 'text') => (
    <label className={styles.field} htmlFor={`${id}-${key}`}>
      <span>{label}</span>
      <input
        id={`${id}-${key}`}
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className={styles.input}
      />
    </label>
  );

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        if (!form.name.trim()) return;
        add.mutate(
          { ...form, company: application.company, role: application.role },
          { onSuccess: onDone },
        );
      }}
    >
      <div className={styles.grid}>
        {field('name', 'Name')}
        {field('position', 'Position')}
        {field('profileUrl', 'LinkedIn profile', 'url')}
        {field('email', 'Email', 'email')}
        <label className={styles.field} htmlFor={`${id}-via`}>
          <span>Found via</span>
          <select
            id={`${id}-via`}
            value={form.foundVia}
            onChange={(e) => setForm({ ...form, foundVia: e.target.value })}
            className={styles.input}
          >
            {CONTACT_SOURCES.map((source) => (
              <option key={source}>{source}</option>
            ))}
          </select>
        </label>
      </div>
      <div className={styles.actions}>
        <Button variant="ghost" type="button" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={!form.name.trim() || add.isPending}>
          Add contact
        </Button>
      </div>
    </form>
  );
}

function LogForm({ contact, onDone }: { contact: Contact; onDone: () => void }) {
  const log = useLogTouch();
  const id = useId();
  const today = isoDate();
  const [text, setText] = useState('');
  const [status, setStatus] = useState(
    contact.status === 'To contact' ? 'Messaged' : contact.status,
  );
  const [next, setNext] = useState(addDays(today, FOLLOW_UP_AFTER_MESSAGE_DAYS));

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return;
        log.mutate(
          { contact, touch: { date: today, text: text.trim(), status, nextFollowUp: next } },
          { onSuccess: onDone },
        );
      }}
    >
      <label className={styles.field} htmlFor={`${id}-text`}>
        <span>What happened</span>
        <textarea
          id={`${id}-text`}
          rows={2}
          value={text}
          placeholder="Sent a short message on LinkedIn after applying"
          onChange={(e) => setText(e.target.value)}
          className={styles.input}
        />
      </label>
      <div className={styles.row}>
        <StatusPill
          value={status}
          options={CONTACT_STATUS_OPTIONS}
          onChange={(value) => setStatus(value)}
        />
        <label className={styles.inline} htmlFor={`${id}-next`}>
          <span>Next follow-up</span>
          <input
            id={`${id}-next`}
            type="date"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className={styles.input}
          />
        </label>
      </div>
      <div className={styles.actions}>
        <Button variant="ghost" type="button" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={!text.trim() || log.isPending}>
          Save note
        </Button>
      </div>
    </form>
  );
}

function ContactCard({ contact }: { contact: Contact }) {
  const [logging, setLogging] = useState(false);
  const changeStatus = useChangeContactStatus();
  const entries = parseLog(contact.log);

  return (
    <li className={styles.contact}>
      <div className={styles.contactHead}>
        <span className={styles.avatar} aria-hidden>
          <UserRound size={16} />
        </span>
        <div className={styles.who}>
          <strong>{contact.name}</strong>
          <span>
            {[contact.position, contact.foundVia && `via ${contact.foundVia}`]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </div>
        <StatusPill
          value={contact.status}
          options={CONTACT_STATUS_OPTIONS}
          onChange={(status) => changeStatus.mutate({ contact, status })}
        />
      </div>
      <div className={styles.links}>
        {contact.profileUrl && (
          <a href={contact.profileUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={13} aria-hidden /> Profile
          </a>
        )}
        {contact.email && (
          <a href={`mailto:${contact.email}`}>
            <Mail size={13} aria-hidden /> {contact.email}
          </a>
        )}
        {contact.nextFollowUp && (
          <Badge tone={daysUntil(contact.nextFollowUp) <= 0 ? 'warning' : 'neutral'}>
            follow up {relativeDay(contact.nextFollowUp)}
          </Badge>
        )}
      </div>
      {entries.length > 0 && (
        <ol className={styles.log}>
          {entries.map((entry, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: log lines have no ids and never reorder
            <li key={i}>
              <time>{entry.date || '—'}</time>
              <span>{entry.text}</span>
            </li>
          ))}
        </ol>
      )}
      {logging ? (
        <LogForm contact={contact} onDone={() => setLogging(false)} />
      ) : (
        <Button variant="ghost" onClick={() => setLogging(true)}>
          <Plus size={14} aria-hidden /> Add note
        </Button>
      )}
    </li>
  );
}

/**
 * People at the company for one application: who they are, how to reach them,
 * and a dated log of every message, with the next follow-up. Data: the Contacts tab.
 */
export function ContactsPanel({
  application,
  contacts,
}: {
  application: Application;
  contacts: Contact[];
}) {
  const [adding, setAdding] = useState(false);

  return (
    <div className={styles.panel}>
      {contacts.length === 0 && !adding && (
        <p className={styles.empty}>
          Nobody yet. A recruiter or the hiring manager can move an application faster than the
          portal. Add a person you found, or let Claude look.
        </p>
      )}
      {contacts.length > 0 && (
        <ul className={styles.list}>
          {contacts.map((contact) => (
            <ContactCard key={contact.id} contact={contact} />
          ))}
        </ul>
      )}
      {adding ? (
        <AddContactForm application={application} onDone={() => setAdding(false)} />
      ) : (
        <div className={styles.actions}>
          <CopyCommandButton command={findContactsCommand(application)} variant="ghost" />
          <Button variant="secondary" onClick={() => setAdding(true)}>
            <Plus size={14} aria-hidden /> Add contact
          </Button>
        </div>
      )}
    </div>
  );
}
