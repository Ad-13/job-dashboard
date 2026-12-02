import type { Application } from './application';

const key = (company: string, role: string) =>
  `${company.trim().toLowerCase()}|${role.trim().toLowerCase()}`;

/**
 * The application that continues a vacancy (same company + role). Structural input,
 * so the vacancy entity is not imported. Undefined while the vacancy was not sent.
 */
export function findApplicationFor(
  applications: readonly Application[],
  vacancy: { company: string; title: string },
): Application | undefined {
  const wanted = key(vacancy.company, vacancy.title);
  return applications.find((a) => key(a.company, a.role) === wanted);
}
