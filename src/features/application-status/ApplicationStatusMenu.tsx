import {
  APPLICATION_STATUS_OPTIONS,
  type Application,
  canonicalApplicationStatus,
} from '@/entities/application';
import { StatusPill } from '@/shared/ui';
import { useChangeApplicationStatus } from './useChangeApplicationStatus';

/** An application's status pill wired to the sheet (Applications column L). */
export function ApplicationStatusMenu({ application }: { application: Application }) {
  const changeStatus = useChangeApplicationStatus();
  return (
    <StatusPill
      value={canonicalApplicationStatus(application.status)}
      options={APPLICATION_STATUS_OPTIONS}
      onChange={(status) => changeStatus.mutate({ application, status })}
    />
  );
}
