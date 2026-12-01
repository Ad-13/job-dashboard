import { describe, expect, it } from 'vitest';
import { googleDocId, isDocId } from './google-docs';

describe('googleDocId', () => {
  it('reads the id from a Docs edit link', () => {
    expect(
      googleDocId(
        'https://docs.google.com/document/d/1jNrZZebqXwTlg4qW0ls02vN5OVp3SNysqZDWUzkIxJY/edit',
      ),
    ).toBe('1jNrZZebqXwTlg4qW0ls02vN5OVp3SNysqZDWUzkIxJY');
  });

  it('rejects other hosts, plain http and non-links', () => {
    expect(googleDocId('https://evil.example/document/d/abc/edit')).toBeNull();
    expect(googleDocId('http://docs.google.com/document/d/abc/edit')).toBeNull();
    expect(googleDocId('Letter')).toBeNull();
    expect(googleDocId('')).toBeNull();
  });

  it('checks ids that come back through the URL', () => {
    expect(isDocId('abc-DEF_123')).toBe(true);
    expect(isDocId('abc/../x')).toBe(false);
  });
});
