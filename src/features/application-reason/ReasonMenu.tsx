import { APPLICATION_REASON_OPTIONS, type Application, isClosed } from '@/entities/application';
import { StatusPill } from '@/shared/ui';
import { useChangeReason } from './useChangeReason';

/**
 * Why the application ended, next to its status. Shown only for ended processes
 * (Rejected, No answer, Withdrawn); "Add reason" until one is picked.
 */
export function ReasonMenu({ application }: { application: Application }) {
  const change = useChangeReason();
  if (!isClosed(application.status)) return null;
  return (
    <StatusPill
      value={application.reason || 'Add reason'}
      options={APPLICATION_REASON_OPTIONS}
      onChange={(reason) => change.mutate({ application, reason })}
    />
  );
}
