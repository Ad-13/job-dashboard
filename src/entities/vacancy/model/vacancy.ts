import { z } from 'zod';
import type { SheetRow } from '@/shared/api/sheet-client';
import { sheetDate } from '@/shared/lib/dates';
import { stableId } from '@/shared/lib/stable-id';

export const VACANCY_TIERS = ['A', 'B', 'C'] as const;
export const VACANCY_STATUSES = ['new', 'applying', 'paused', 'applied', 'skipped'] as const;

export const VacancyTierSchema = z.enum(VACANCY_TIERS);
export const VacancyStatusSchema = z.enum(VACANCY_STATUSES);

/**
 * One row of the "Vacancies" tab (columns B..W), written by the /job-digest skill.
 * The Link column holds a plain URL: the Sheets connector returns formatted values,
 * so a HYPERLINK label would hide the address from the dashboard.
 */
export const VacancySchema = z.object({
  id: z.string(),
  rowNumber: z.number().int().positive(),
  found: z.iso.date(),
  company: z.string().trim().min(1),
  title: z.string().trim().min(1),
  location: z.string().trim(),
  language: z.string().trim(),
  source: z.string().trim(),
  link: z.url(),
  posted: z.string().trim(),
  tier: VacancyTierSchema,
  why: z.string().trim(),
  flags: z.array(z.string()),
  salary: z.string().trim(),
  status: VacancyStatusSchema,
  /** Full posting text (column O), saved by /job-digest. Empty for rows saved before it existed. */
  description: z.string(),
  /** Google Docs links written by /job-application-package (columns P, Q). Empty until generated. */
  cvUrl: z.string().trim(),
  letterUrl: z.string().trim(),
  /** Andrew's own notes (column R), edited from the dashboard. */
  notes: z.string(),
  /** Where /job-digest found the vacancy (column S), e.g. an aggregator page. Empty when it is the posting itself. */
  foundUrl: z.string().trim(),
  /** The company website (column T). */
  companyUrl: z.string().trim(),
  /** Why the sources disagree (column U), e.g. "404 on the employer site, 2 days ago on WeAreDevelopers". */
  sourceNote: z.string().trim(),
  /** When Andrew marked it applied (column V), stamped by the dashboard. Empty for older rows. */
  appliedOn: z.union([z.iso.date(), z.literal('')]),
  /** Andrew's favourite (column W): "yes" in the sheet, toggled with the star in the dashboard. */
  starred: z.boolean(),
});

export type Vacancy = z.infer<typeof VacancySchema>;
export type VacancyTier = z.infer<typeof VacancyTierSchema>;
export type VacancyStatus = z.infer<typeof VacancyStatusSchema>;

export function vacancyFromRow(row: SheetRow, rowNumber: number): unknown {
  const [
    found,
    company,
    title,
    location,
    language,
    source,
    link,
    posted,
    tier,
    why,
    flags,
    salary,
    status,
    description,
    cvUrl,
    letterUrl,
    notes,
    foundUrl,
    companyUrl,
    sourceNote,
    appliedOn,
    starred,
  ] = row;
  return {
    id: stableId(link ?? `row-${rowNumber}`),
    rowNumber,
    found: sheetDate(found),
    company,
    title,
    location: location ?? '',
    language: language ?? '',
    source: source ?? '',
    link,
    posted: sheetDate(posted),
    tier,
    why: why ?? '',
    flags: (flags ?? '')
      .split(';')
      .map((f) => f.trim())
      .filter(Boolean),
    salary: salary ?? '',
    status: (status || 'new').toLowerCase(),
    description: description ?? '',
    cvUrl: cvUrl ?? '',
    letterUrl: letterUrl ?? '',
    notes: notes ?? '',
    foundUrl: foundUrl ?? '',
    companyUrl: companyUrl ?? '',
    sourceNote: sourceNote ?? '',
    appliedOn: sheetDate(appliedOn),
    starred: /^(yes|true|1|x|★)$/i.test((starred ?? '').trim()),
  };
}
