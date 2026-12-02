export {
  type ContactRepository,
  type ContactTouch,
  createContactRepository,
  type NewContact,
} from './api/contact-repository';
export { contactKeys, contactsQuery } from './api/queries';
export { ContactRepositoryContext, useContactRepository } from './api/repository-context';
export * from './model/contact';
export {
  CONTACT_SOURCES,
  CONTACT_STATUS_OPTIONS,
  CONTACT_STATUSES,
  contactStatusTone,
  FOLLOW_UP_AFTER_MESSAGE_DAYS,
} from './model/presentation';
export { SAMPLE_CONTACT_HEADER, SAMPLE_CONTACT_ROWS } from './model/sample-rows';
