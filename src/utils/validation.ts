export interface ParseResult {
  ok: true;
  values: number[];
}

export interface ParseError {
  ok: false;
  error: string;
}

export function parseIntegerList(
  raw: string,
  opts: { minLen: number; maxLen: number; minVal: number; maxVal: number }
): ParseResult | ParseError {
  const tokens = raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (tokens.length < opts.minLen || tokens.length > opts.maxLen) {
    return {
      ok: false,
      error: `Enter between ${opts.minLen} and ${opts.maxLen} integers (got ${tokens.length}).`,
    };
  }

  const values: number[] = [];
  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) {
      return {
        ok: false,
        error: `"${token}" is not a valid integer.`,
      };
    }
    const n = Number(token);
    if (n < opts.minVal || n > opts.maxVal) {
      return {
        ok: false,
        error: `Value ${n} is out of range (${opts.minVal} to ${opts.maxVal}).`,
      };
    }
    values.push(n);
  }

  return { ok: true, values };
}

export function isSortedAscending(values: number[]): boolean {
  for (let i = 1; i < values.length; i++) {
    if (values[i] < values[i - 1]) return false;
  }
  return true;
}

export function parseSingleInteger(
  raw: string,
  minVal: number,
  maxVal: number
): { ok: true; value: number } | ParseError {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return { ok: false, error: 'Enter a valid integer.' };
  }
  const value = Number(trimmed);
  if (value < minVal || value > maxVal) {
    return { ok: false, error: `Value must be between ${minVal} and ${maxVal}.` };
  }
  return { ok: true, value };
}
