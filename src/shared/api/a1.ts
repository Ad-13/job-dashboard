/** Minimal A1 parsing for ranges like `Tab!B3:N`, `Tab!H5`, `Tab!B3:N19`. */
export interface A1Range {
  tab: string;
  startCol: number; // 0-based
  startRow: number; // 1-based, as in the sheet
  endCol: number;
  endRow: number | null; // null = open-ended
}

const colIndex = (letters: string) =>
  [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;

export function parseA1(range: string): A1Range {
  const match = /^(.+)!([A-Z]+)(\d+)(?::([A-Z]+)(\d*))?$/.exec(range);
  if (!match) throw new Error(`Unsupported A1 range: ${range}`);
  const [, tab = '', c1 = 'A', r1 = '1', c2, r2] = match;
  return {
    tab,
    startCol: colIndex(c1),
    startRow: Number(r1),
    endCol: colIndex(c2 ?? c1),
    endRow: c2 === undefined ? Number(r1) : r2 ? Number(r2) : null,
  };
}
