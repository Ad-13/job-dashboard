import type { Vacancy } from './vacancy';

const https = (url: string) => (url.startsWith('https://') ? url : null);

/** Host name for a link label: "https://www.wearedevelopers.com/..." -> "wearedevelopers.com". */
export const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

/**
 * The outside links of a vacancy. Only https links are returned (sheet values are untrusted).
 * - posting: column H, the page to apply on.
 * - foundAt: column S, where /job-digest found it (an aggregator), only when it differs from the posting.
 * - company: column T, the company website.
 */
export function vacancyLinks(vacancy: Pick<Vacancy, 'link' | 'foundUrl' | 'companyUrl'>) {
  const posting = https(vacancy.link);
  const found = https(vacancy.foundUrl);
  return {
    posting,
    foundAt: found && found !== posting ? found : null,
    company: https(vacancy.companyUrl),
  };
}
