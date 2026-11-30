import type { Vacancy } from './vacancy';

/** The chat command that builds the full application package for a vacancy. */
export const packageCommand = (vacancy: Pick<Vacancy, 'link'>) =>
  `/job-application-package ${vacancy.link}`;
