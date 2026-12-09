import { describe, expect, it } from 'vitest';
import { generateBinarySearchFrames, PSDA_W11_ARRAY } from '../binarySearch';
import { isSortedAscending } from '../../utils/validation';

describe('Binary Search (PSDA W11)', () => {
  it('finds 73 at index 14 in the exact PSDA W11 slide array', () => {
    const frames = generateBinarySearchFrames(PSDA_W11_ARRAY, 73);
    const last = frames[frames.length - 1];
    expect(last.state.result).toBe('found');
    expect(last.state.foundIndex).toBe(14);
    expect(last.phase).toBe('found');
  });

  it('returns not_found (-1) for 40 in the PSDA W11 slide array', () => {
    const frames = generateBinarySearchFrames(PSDA_W11_ARRAY, 40);
    const last = frames[frames.length - 1];
    expect(last.state.result).toBe('not_found');
    expect(last.state.foundIndex).toBeNull();
    expect(last.phase).toBe('not_found');
  });

  it('handles left and right edge indices (0 and 15)', () => {
    const left = generateBinarySearchFrames(PSDA_W11_ARRAY, 3);
    expect(left[left.length - 1].state.foundIndex).toBe(0);

    const right = generateBinarySearchFrames(PSDA_W11_ARRAY, 80);
    expect(right[right.length - 1].state.foundIndex).toBe(15);
  });

  it('detects unsorted input arrays accurately', () => {
    expect(isSortedAscending(PSDA_W11_ARRAY)).toBe(true);
    expect(isSortedAscending([1, 5, 3, 9])).toBe(false);
  });
});
