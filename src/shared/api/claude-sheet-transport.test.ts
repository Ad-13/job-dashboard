import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.resetModules();
  delete window.claude;
});

async function transportWith(callTool: (...args: unknown[]) => Promise<unknown>) {
  window.claude = { use: () => Promise.resolve({ callTool } as never) };
  const { createClaudeSheetTransport } = await import('./claude-sheet-transport');
  return createClaudeSheetTransport('sheet-id');
}

describe('createClaudeSheetTransport', () => {
  it('reads each range with get_values and stringifies cells', async () => {
    const callTool = vi
      .fn()
      .mockResolvedValue({ payload: { range: 'A', values: [['x', 2, true]] } });
    const transport = await transportWith(callTool);

    await expect(transport.batchGet(['A!B3:C'])).resolves.toEqual({
      'A!B3:C': [['x', '2', 'true']],
    });
    expect(callTool).toHaveBeenCalledWith(
      'Google Sheets',
      'get_values',
      { spreadsheetId: 'sheet-id', range: 'A!B3:C' },
      { cache: false },
    );
  });

  it('treats a tab that does not exist yet as empty', async () => {
    const callTool = vi
      .fn()
      .mockRejectedValue({ code: 'tool_error', message: 'Unable to parse range: Vacancies!B3:N' });
    const transport = await transportWith(callTool);

    await expect(transport.batchGet(['Vacancies!B3:N'])).resolves.toEqual({ 'Vacancies!B3:N': [] });
  });

  it('turns connector failures into an actionable, non-retryable error', async () => {
    const callTool = vi.fn().mockRejectedValue({ code: 'needs_reauth', message: 'token expired' });
    const transport = await transportWith(callTool);
    const { isRetryableError } = await import('./claude-sheet-transport');

    const error = await transport.batchGet(['A']).catch((e: unknown) => e);
    expect((error as Error).message).toMatch(/reconnected/);
    expect(isRetryableError(error)).toBe(false);
  });
});
