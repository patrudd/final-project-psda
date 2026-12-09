import { describe, expect, it } from 'vitest';
import { mulberry32, randInt } from '../../utils/prng';

describe('mulberry32 deterministic PRNG', () => {
  it('produces identical sequences for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const seqA = Array.from({ length: 10 }, () => randInt(a, 0, 100));
    const seqB = Array.from({ length: 10 }, () => randInt(b, 0, 100));
    expect(seqA).toEqual(seqB);
  });

  it('produces distinct sequences for different seeds', () => {
    const a = mulberry32(42);
    const b = mulberry32(99);
    const seqA = Array.from({ length: 10 }, () => randInt(a, 0, 100));
    const seqB = Array.from({ length: 10 }, () => randInt(b, 0, 100));
    expect(seqA).not.toEqual(seqB);
  });
});
