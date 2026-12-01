import { googleDocId } from '@/shared/lib/google-docs';
import type { Vacancy } from './vacancy';

export interface VacancyDocument {
  kind: 'cv' | 'letter';
  label: string;
  /** The link from the sheet if it is https, else '' (not generated, or a note instead of a link). */
  url: string;
  /** Google Docs file id when the link is a Doc, so the dashboard can read it in place. */
  fileId: string | null;
}

const make = (kind: VacancyDocument['kind'], label: string, url: string): VacancyDocument => ({
  kind,
  label,
  url: url.startsWith('https://') ? url : '',
  fileId: googleDocId(url),
});

/** CV (column P) and cover letter (column Q) of a vacancy, in display order. */
export function vacancyDocuments(vacancy: Pick<Vacancy, 'cvUrl' | 'letterUrl'>): VacancyDocument[] {
  return [make('cv', 'CV', vacancy.cvUrl), make('letter', 'Cover letter', vacancy.letterUrl)];
}

export const hasDocuments = (vacancy: Pick<Vacancy, 'cvUrl' | 'letterUrl'>) =>
  vacancyDocuments(vacancy).some((doc) => doc.url !== '');
