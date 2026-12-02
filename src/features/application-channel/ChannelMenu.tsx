import { APPLICATION_CHANNEL_OPTIONS, type Application } from '@/entities/application';
import { StatusPill } from '@/shared/ui';
import { useChangeChannel } from './useChangeChannel';

/** How the application was sent: company site, job board, LinkedIn Easy Apply, recruiter... */
export function ChannelMenu({ application }: { application: Application }) {
  const change = useChangeChannel();
  return (
    <StatusPill
      value={application.channel || 'Set channel'}
      options={APPLICATION_CHANNEL_OPTIONS}
      onChange={(channel) => change.mutate({ application, channel })}
    />
  );
}
