import { z } from 'zod';

/**
 * Build-time settings. Parsed once so a typo in an .env file fails loudly at
 * startup instead of silently picking the wrong router or data source.
 */
const EnvSchema = z.object({
  VITE_HISTORY: z.enum(['browser', 'memory']).default('browser'),
  VITE_DATA_SOURCE: z.enum(['fake', 'sheets']).default('fake'),
});

export type Env = z.infer<typeof EnvSchema>;
export const env: Env = EnvSchema.parse(import.meta.env);
