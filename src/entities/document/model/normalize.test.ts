import { describe, expect, it } from 'vitest';
import { normalizeDriveMarkdown } from './normalize';

describe('normalizeDriveMarkdown', () => {
  it('drops bold markers around a lone colon', () => {
    expect(normalizeDriveMarkdown('Frontend**:**  React')).toBe('Frontend:  React');
  });

  it('keeps real bold text', () => {
    expect(normalizeDriveMarkdown('**Andrew Krupin** and **Fuxam:**')).toBe(
      '**Andrew Krupin** and **Fuxam:**',
    );
  });
});
