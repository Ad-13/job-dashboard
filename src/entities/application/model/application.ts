import { z } from 'zod';
import type { SheetRow } from '@/shared/api/sheet-client';
import { sheetDate } from '@/shared/lib/dates';
import { stableId } from '@/shared/lib/stable-id';

const optionalDate = z.union([z.iso.date(), z.literal('')]);

/**
 * One row of the "Applications" tab (columns B..R), kept by the application-tracker skill.
 * Link, CV and letter columns currently hold HYPERLINK labels; raw URLs are added
 * as extra columns in step 0.5.
 */
export const ApplicationSchema = z.object({
  id: z.string(),
  rowNumber: z.number().int().positive(),
  dateApplied: optionalDate,
  company: z.string().trim().min(1),
  role: z.string().trim().min(1),
  location: z.string().trim(),
  source: z.string().trim(),
  postingDate: optionalDate,
  status: z.string().trim().min(1),
  salary: z.string().trim(),
  nextStep: z.string().trim(),
  nextStepDate: optionalDate,
  contact: z.string().trim(),
  notes: z.string().trim(),
  /** Why the process ended (column Q), one of APPLICATION_REASONS; empty while it is still running. */
  reason: z.string().trim(),
  /** How the application was sent (column R), one of APPLICATION_CHANNELS; empty when unknown. */
  channel: z.string().trim(),
});

export type Application = z.infer<typeof ApplicationSchema>;

export function applicationFromRow(row: SheetRow, rowNumber: number): unknown {
  const [
    dateApplied,
    company,
    role,
    location,
    source,
    postingDate,
    ,
    ,
    ,
    salary,
    status,
    nextStep,
    nextStepDate,
    contact,
    notes,
    reason,
    channel,
  ] = row;
  return {
    id: stableId(`${company ?? ''}|${role ?? ''}|${rowNumber}`),
    rowNumber,
    dateApplied: sheetDate(dateApplied),
    company,
    role,
    location: location ?? '',
    source: source ?? '',
    postingDate: sheetDate(postingDate),
    status,
    salary: salary ?? '',
    nextStep: nextStep ?? '',
    nextStepDate: sheetDate(nextStepDate),
    contact: contact ?? '',
    notes: notes ?? '',
    reason: reason ?? '',
    channel: channel ?? '',
  };
}
