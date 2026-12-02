import { describe, expect, it } from 'vitest';
import { appendLog, type Contact, contactsFor, parseLog } from './contact';

describe('contact log', () => {
  it('appends one dated line and reads entries newest first', () => {
    let log = appendLog('', { date: '2026-12-02', text: 'Found on the careers page' });
    log = appendLog(log, { date: '2026-12-03', text: 'Messaged on LinkedIn\nwith a short note' });
    expect(log).toBe(
      '2026-12-02: Found on the careers page\n2026-12-03: Messaged on LinkedIn with a short note',
    );
    expect(parseLog(log)[0]).toEqual({
      date: '2026-12-03',
      text: 'Messaged on LinkedIn with a short note',
    });
  });

  it('keeps hand-written lines without a date', () => {
    expect(parseLog('called HR')).toEqual([{ date: '', text: 'called HR' }]);
  });
});

describe('contactsFor', () => {
  const contact = (company: string, role: string) => ({ company, role }) as Contact;
  it('matches the same company, with the same role or no role', () => {
    const all = [
      contact('Redcare', ''),
      contact('redcare ', 'Fullstack'),
      contact('Redcare', 'QA'),
    ];
    expect(contactsFor(all, { company: 'Redcare', role: 'fullstack' })).toHaveLength(2);
  });
});
