import type { Vacancy } from '@/entities/vacancy';

/** [lat, lng] of places that appear in Andrew's vacancies. Unknown places are skipped. */
const PLACES: Array<[RegExp, [number, number]]> = [
  [/kleve/i, [51.79, 6.14]],
  [/düsseldorf|duesseldorf/i, [51.23, 6.78]],
  [/köln|koeln|cologne/i, [50.94, 6.96]],
  [/bochum/i, [51.48, 7.22]],
  [/essen/i, [51.46, 7.01]],
  [/duisburg/i, [51.43, 6.76]],
  [/krefeld/i, [51.33, 6.56]],
  [/neuss/i, [51.2, 6.69]],
  [/erkelenz/i, [51.08, 6.32]],
  [/mönchengladbach|moenchengladbach/i, [51.19, 6.44]],
  [/berlin/i, [52.52, 13.4]],
  [/hamburg/i, [53.55, 9.99]],
  [/bremen/i, [53.08, 8.8]],
  [/münchen|munich/i, [48.14, 11.58]],
  [/frankfurt/i, [50.11, 8.68]],
  [/amsterdam|\bnl\b|netherlands/i, [52.37, 4.9]],
  [/london|\buk\b/i, [51.51, -0.13]],
  // "Remote, Germany" and similar: the middle of Germany.
  [/germany|deutschland|remote/i, [51.16, 10.45]],
];

export const HOME: [number, number] = [51.79, 6.14];

export function placeOf(vacancy: Vacancy): [number, number] | undefined {
  return PLACES.find(([pattern]) => pattern.test(vacancy.location))?.[1];
}
