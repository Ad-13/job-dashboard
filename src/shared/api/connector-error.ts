import { isMcpError } from './claude-runtime';

/** A connector failure the UI can explain: `code` drives what we tell the user to do. */
export class ConnectorError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly retryable = false,
  ) {
    super(message);
    this.name = 'ConnectorError';
  }
}

/** Only transient failures are worth an automatic retry; auth and setup problems are not. */
export function isRetryableError(error: unknown): boolean {
  return !(error instanceof ConnectorError) || error.retryable;
}

/** Which connector failed and what the dashboard needs it for; both go into the message. */
export interface Connector {
  service: string;
  purpose: string;
}

const NOT_GRANTED = 'This view cannot use connectors. Open the dashboard on claude.ai.';

/** One fix per error code of the runtime contract, shared by every connector the app uses. */
const FIX_BY_CODE = {
  needs_reauth: '{service} needs to be reconnected: claude.ai → Settings → Connectors.',
  server_not_connected: 'Add the {service} connector in claude.ai → Settings → Connectors.',
  selection_required: 'Choose which {service} connection to use in the prompt claude.ai shows.',
  not_in_manifest: 'Allow {service} for this dashboard to {purpose}.',
  approval_required: 'Allow {service} for this dashboard to {purpose}.',
  not_granted: NOT_GRANTED,
  capability_disabled: NOT_GRANTED,
  blocked_by_policy: 'Your organisation blocks this {service} action.',
  server_unavailable: '{service} did not answer. Try again in a moment.',
} as const satisfies Record<string, string>;

function fixFor(code: string, { service, purpose }: Connector): string | undefined {
  if (!Object.hasOwn(FIX_BY_CODE, code)) return undefined;
  return FIX_BY_CODE[code as keyof typeof FIX_BY_CODE]
    .replace('{service}', service)
    .replace('{purpose}', purpose);
}

/** `window.claude` is missing or refused the capability: nothing to retry. */
export const notGrantedError = () => new ConnectorError('not_granted', NOT_GRANTED);

export function toConnectorError(connector: Connector, error: unknown): ConnectorError {
  if (!isMcpError(error)) {
    return new ConnectorError(
      'unknown',
      `Unexpected error while talking to ${connector.service}.`,
      true,
    );
  }
  const message = fixFor(error.code, connector) ?? `${connector.service} error: ${error.message}`;
  return new ConnectorError(error.code, message, error.retryable === true);
}
