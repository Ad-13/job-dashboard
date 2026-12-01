import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.resetModules();
  delete window.claude;
});

async function readerWith(callTool: (...args: unknown[]) => Promise<unknown>) {
  window.claude = { use: () => Promise.resolve({ callTool } as never) };
  const { createClaudeDocumentReader } = await import('./document-reader');
  return createClaudeDocumentReader();
}

describe('createClaudeDocumentReader', () => {
  it('reads a doc with Google Drive read_file_content, without the runtime cache', async () => {
    const callTool = vi.fn().mockResolvedValue({
      payload: { title: 'CV', fileContent: '# Hi', viewUrl: 'https://docs.google.com/x' },
    });
    const reader = await readerWith(callTool);

    await expect(reader.read('file-1')).resolves.toEqual({
      title: 'CV',
      markdown: '# Hi',
      url: 'https://docs.google.com/x',
    });
    expect(callTool).toHaveBeenCalledWith(
      'Google Drive',
      'read_file_content',
      { fileId: 'file-1' },
      { cache: false },
    );
  });

  it('explains a missing grant in terms of Google Drive', async () => {
    const reader = await readerWith(() =>
      Promise.reject({ code: 'not_in_manifest', message: 'no' }),
    );
    await expect(reader.read('file-1')).rejects.toMatchObject({
      code: 'not_in_manifest',
      message: 'Allow Google Drive for this dashboard to read your CVs and letters.',
      retryable: false,
    });
  });

  it('rejects a payload without text', async () => {
    const reader = await readerWith(() => Promise.resolve({ payload: { title: 'x' } }));
    await expect(reader.read('file-1')).rejects.toMatchObject({ code: 'bad_payload' });
  });
});
