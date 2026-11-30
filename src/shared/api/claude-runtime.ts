/**
 * The slice of the Claude Artifact runtime this app uses. Inside a published
 * Artifact, `window.claude.use("mcp")` resolves the viewer's connectors; anywhere
 * else (dev server, tests, a saved copy) `window.claude` is missing.
 * Authoritative shapes: the platform's mcp.d.ts (runtime contract 0.2.99).
 */
export interface McpError {
  code: string;
  message: string;
  retryable?: boolean;
}

export interface McpCallResult {
  payload?: unknown;
}

export interface McpNamespace {
  callTool(
    server: string,
    tool: string,
    input?: unknown,
    options?: { cache?: false | { staleTime?: number; gcTime?: number; refresh?: boolean } },
  ): Promise<McpCallResult>;
}

declare global {
  interface Window {
    claude?: { use(name: 'mcp'): Promise<McpNamespace | null> };
  }
}

let mcpPromise: Promise<McpNamespace | null> | null = null;

/** Resolves the connector API once; `null` when the page is not running inside Claude. */
export function getMcp(): Promise<McpNamespace | null> {
  mcpPromise ??= window.claude?.use('mcp') ?? Promise.resolve(null);
  return mcpPromise;
}

export function isMcpError(error: unknown): error is McpError {
  return typeof error === 'object' && error !== null && 'code' in error && 'message' in error;
}
